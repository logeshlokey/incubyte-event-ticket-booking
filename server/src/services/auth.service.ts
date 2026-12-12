import bcrypt from "bcryptjs";
import { prisma } from "../config/database";
import { generateToken } from "../utils/jwt";

export class AuthService {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }) {
    const email = data.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);

    try {
      const user = await prisma.user.create({
        data: {
          name: data.name,
          email,
          password: hashedPassword,
          role: "USER",
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });

      const token = generateToken({
        userId: user.id,
        role: user.role,
      });

      return { user, token };
    } catch (error: any) {
      if (error.code === "P2002") {
        throw new Error("EMAIL_ALREADY_EXISTS");
      }

      throw error;
    }
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: {
        email: email.toLowerCase(),
      },
    });

    if (!user) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const token = generateToken({
      userId: user.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}