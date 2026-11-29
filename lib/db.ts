import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function test() {
  const code = await db.sMSCode.create({
    data: {
      code: "121232",
      user: {
        connect: {
          id: 1,
        },
      },
    },
  });
  console.log(code);
}

test();

export default db;
