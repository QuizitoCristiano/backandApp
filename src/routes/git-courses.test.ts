import { test, expect } from "vitest";
import { server } from "../app.ts";
import { mockCourse } from "../factories/moke-course.ts";
import request from "supertest";
import { randomUUID } from "crypto";

test('get courses', async () => {
    await server.ready();

    const titleId = randomUUID();
    await request(server.server)
        .post('/courses')
        .set('Content-Type', 'application/json')
        .send({ title: titleId, description: null });

    const response = await request(server.server)
        .get('/courses')
        .query({ search: titleId }); // sem limit/page

    expect(response.status).toEqual(200);
    expect(response.body.total).toBeGreaterThan(0);
    expect(response.body.courses).toEqual(
        expect.arrayContaining([
            expect.objectContaining({
                id: expect.any(String),
                title: titleId,
            }),
        ]),
    );
});



