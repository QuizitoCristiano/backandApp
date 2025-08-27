import { test, expect } from "vitest";
import request from "supertest";
import { server } from "../app.ts";
import { mockCourse } from "../factories/moke-course.ts";


test('GET /courses/:id', async () => {
    await server.ready();

    const course = await mockCourse();

    const response = await request(server.server)
    .get(`/courses/${course.id}`);

    expect(response.status).toEqual(200);
    expect(response.body).toEqual({
        course: {
            id: expect.any(String),
            title: expect.any(String),
            description: null,
            
        }
    })
})