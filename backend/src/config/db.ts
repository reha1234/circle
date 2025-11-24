//koneksi DB
import { PrismaClient } from "@prisma/client";

// Pola Singleton: Mencegah too many connections error
const prisma = new PrismaClient({});
export default prisma;
