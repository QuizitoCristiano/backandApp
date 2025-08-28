import { pgTable, uuid, text, timestamp, pgEnum} from "drizzle-orm/pg-core";
import { uniqueIndex } from "drizzle-orm/pg-core"; // ✅ Import correto para Postgres

export const userRole = pgEnum("user_role", [
  "Student", 
  "manager"
]);

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull().unique(),
  password: text().notNull(),
  role: userRole().notNull().default("Student"),
});

export const courses = pgTable("courses", {
  id: uuid().primaryKey().defaultRandom(),
  title: text().notNull().unique(),
  description: text(),
});

export const enrollments = pgTable(
  "enrollments",
  {
    id: uuid().primaryKey().defaultRandom(), // chave primária única
    userId: uuid()
      .notNull()
      .references(() => users.id), // FK para users
    courseId: uuid()
      .notNull()
      .references(() => courses.id), // FK para courses
    createdAt: timestamp().notNull().defaultNow(), // data de criação
  },
  (table) => ({
    uniqueUserCourse: uniqueIndex("user_course_unique").on(
      table.userId,
      table.courseId
    ),
  })
);
