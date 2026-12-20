import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "./auth.config";
import { connectDB } from "@/lib/mongodb";
import { loginSchema } from "@/validations/auth";
import User from "@/models/User";
import { checkRateLimit } from "@/lib/rateLimit";

class InvalidLogin extends CredentialsSignin {
  code = "invalid_credentials";
}
class TooManyAttempts extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) throw new InvalidLogin();
        const { email, password } = parsed.data;

        if (!checkRateLimit(`login:${email}`, 8, 15 * 60 * 1000)) throw new TooManyAttempts();

        await connectDB();
        const user = await User.findOne({ email }).select("+passwordHash");
        if (!user || !user.isActive) throw new InvalidLogin();
        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) throw new InvalidLogin();

        user.lastLoginAt = new Date();
        await user.save();
        return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
});
