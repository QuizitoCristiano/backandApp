import { faker } from "@faker-js/faker";
import { courses } from "../database/schema.ts";
import { db } from "../database/client.ts";



export async function mockCourse() {
  const result = await db.insert(courses).values({
    title: faker.lorem.words(4),
  }).returning()

  return result[0]
}


