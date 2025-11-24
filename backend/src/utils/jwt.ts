import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "rahasia_dapur";

// Define payload type untuk konsistency
export interface JWTPayload {
  id: number;
  username: string;
}

export const signToken = (payload: any): string => {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    return jwt.verify(token, SECRET) as JWTPayload;
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
};
