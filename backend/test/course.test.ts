import { requestCourseCreate, requestCourseList, requestCourseInfo, requestCourseInfoUpdate, requestCourseRemove, requestAdminAuthLogout } from '../src/requestHelpers.js';
import { courseCreate, courseList, courseInfo, courseInfoUpdate, courseRemove } from '../src/course.js';
import { adminAuthRegister } from '../src/auth.js';
import { getData, setData } from '../src/dataStore.js';
import { findStudentIdFromSession } from '../src/helper.js';
import { beforeEach, describe, expect, test } from 'vitest';

beforeEach(() => {
    setData({
        studentArray: [],
        StudentAuthArray: [],
        controlUserSessionsArray: [],
        courseArray: [],
    });
});

// Test function courseCreate
describe('courseCreate tests', () => {
    let studentId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au',
            'abc123~!@',
            'Alan',
            'Guo',
            'Computer Science',
            20,
            'UNSW'
        );
        studentId = findStudentIdFromSession(register.controlUserSessionId);
    });

    test('create successfully', () => {
        const result = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 85, 'Course description', 'Course requirement');
        expect(result).toEqual({courseId: expect.any(Number)});
        expect(getData().courseArray).toEqual([
            {course: {
                courseId: result.courseId,
                studentId: studentId,
                courseName: 'Data Structures',
                courseCode: 'COMP2521',
                courseCredit: 6,
                finalGrade: 85,
                courseDescription: 'Course description',
                courseRequirement: 'Course requirement',
            }},
        ]);
    });

    test('create successfully: null grade and empty description and requirement', () => {
        courseCreate(studentId, 'Data Structures', 'COMP2521', 6, null, '', '');
        expect(getData().courseArray[0]).toMatchObject({course: {
            finalGrade: null,
            courseDescription: '',
            courseRequirement: '',
        }});
    });

    test('create successfully: trim name and uppercase code', () => {
        courseCreate(studentId, '  Data Structures  ', 'comp2521', 6, null, '', '');
        expect(getData().courseArray[0]).toMatchObject({course: {
            courseName: 'Data Structures',
            courseCode: 'COMP2521',
        }});
    });

    test('create unsuccessfully: duplicate code with different case', () => {
        courseCreate(studentId, 'Data Structures', 'comp2521', 6, null, '', '');
        expect(() => courseCreate(studentId, 'Algorithms', 'COMP2521', 6, null, '', '')).toThrow('Course already exists');
        expect(getData().courseArray).toHaveLength(1);
    });

    test('create successfully: different students use the same code', async () => {
        const register = await adminAuthRegister('z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW');
        const otherStudentId = findStudentIdFromSession(register.controlUserSessionId);
        const first = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, null, '', '');
        const second = courseCreate(otherStudentId, 'Data Structures', 'COMP2521', 6, null, '', '');
        expect(first.courseId).not.toBe(second.courseId);
        expect(getData().courseArray).toHaveLength(2);
        expect(getData().courseArray[0]).toMatchObject({course: {studentId: studentId}});
        expect(getData().courseArray[1]).toMatchObject({course: {studentId: otherStudentId}});
    });

    test('create unsuccessfully: invalid studentId', () => {
        expect(() => courseCreate(-1, 'Data Structures', 'COMP2521', 6, 85, '', '')).toThrow('Invalid studentId');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: empty name', () => {
        expect(() => courseCreate(studentId, '', 'COMP2521', 6, 85, '', '')).toThrow('Invalid CourseName');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: blank name', () => {
        expect(() => courseCreate(studentId, '   ', 'COMP2521', 6, 85, '', '')).toThrow('Invalid CourseName');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: long name', () => {
        expect(() => courseCreate(studentId, 'a'.repeat(41), 'COMP2521', 6, 85, '', '')).toThrow('Invalid CourseName');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: invalid code', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP@2521', 6, 85, '', '')).toThrow('Invalid CourseCode');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: long code', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'A'.repeat(11), 6, 85, '', '')).toThrow('Invalid CourseCode');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: negative credit', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', -1, 85, '', '')).toThrow('Invalid CourseCredit');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: NaN credit', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', NaN, 85, '', '')).toThrow('Invalid CourseCredit');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: infinite credit', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', Infinity, 85, '', '')).toThrow('Invalid CourseCredit');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: negative grade', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', 6, -1, '', '')).toThrow('Invalid finalGrade');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: grade above one hundred', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 101, '', '')).toThrow('Invalid finalGrade');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: NaN grade', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', 6, NaN, '', '')).toThrow('Invalid finalGrade');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: long description', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 85, 'a'.repeat(301), '')).toThrow('Invalid courseDescription');
        expect(getData().courseArray).toEqual([]);
    });

    test('create unsuccessfully: long requirement', () => {
        expect(() => courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 85, '', 'a'.repeat(301))).toThrow('Invalid courseRequirement');
        expect(getData().courseArray).toEqual([]);
    });
});

// Test POST /v1/admin/courses/create - HTTP layer via requestHelper
describe('POST /v1/admin/courses/create - HTTP layer via requestHelper', () => {
    let controlUserSessionId: string;
    let studentId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister('z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW');
        controlUserSessionId = register.controlUserSessionId;
        studentId = findStudentIdFromSession(controlUserSessionId);
        // Keep an existing course to check that failed requests leave stored courses unchanged.
        courseCreate(studentId, 'Programming', 'COMP1511', 6, null, '', '');
    });

    test('returns 200 for valid creation and saves normalised course details', async () => {
        const response = await requestCourseCreate(controlUserSessionId, '  Data Structures  ', 'comp2521', 6, 85, 'Description', 'Requirement');
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({courseId: expect.any(Number)});
        expect(getData().courseArray).toHaveLength(2);
        expect(getData().courseArray[1]).toEqual({course: {
            courseId: response.body.courseId, studentId: studentId,
            courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6,
            finalGrade: 85, courseDescription: 'Description', courseRequirement: 'Requirement',
        }});
    });

    test('returns 200 for null grade and empty description and requirement', async () => {
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, null, '', '');
        expect(response.statusCode).toBe(200);
        expect(getData().courseArray[1]).toMatchObject({course: {finalGrade: null, courseDescription: '', courseRequirement: ''}});
    });

    test('returns 200 for the same course code owned by another student', async () => {
        const register = await adminAuthRegister('z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW');
        const response = await requestCourseCreate(register.controlUserSessionId, 'Programming', 'COMP1511', 6, null, '', '');
        expect(response.statusCode).toBe(200);
        expect(getData().courseArray).toHaveLength(2);
        expect(getData().courseArray[1]).toMatchObject({course: {studentId: findStudentIdFromSession(register.controlUserSessionId)}});
    });

    test('returns 401 for invalid session', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate('-1', 'Data Structures', 'COMP2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 401 for missing session', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate('', 'Data Structures', 'COMP2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 401 for logged out session', async () => {
        await requestAdminAuthLogout(controlUserSessionId);
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 401 for student no longer exists', async () => {
        const data = getData();
        data.studentArray = [];
        setData(data);
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for duplicate normalised code', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'comp1511', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for invalid name', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, '   ', 'COMP2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for long name', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'a'.repeat(41), 'COMP2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for invalid code', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP@2521', 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for long code', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'a'.repeat(11), 6, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for negative credit', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', -1, 85, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for negative grade', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, -1, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for grade above one hundred', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, 101, '', '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for long description', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, 85, 'a'.repeat(301), '');
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for long requirement', async () => {
        const coursesBefore = getData().courseArray;
        const response = await requestCourseCreate(controlUserSessionId, 'Data Structures', 'COMP2521', 6, 85, '', 'a'.repeat(301));
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.statusCode).toBe(400);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    // Use fetch directly for malformed bodies that the typed request helper cannot represent.

    test('returns 400 for missing courseName', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for missing courseCode', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for missing courseCredit', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', finalGrade: 85, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for missing finalGrade', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for missing courseDescription', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for missing courseRequirement', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for wrong type for courseName', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 123, courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for wrong type for courseCode', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 123, courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for wrong type for courseCredit', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: '6', finalGrade: 85, courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for wrong type for finalGrade', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: '6', courseDescription: '', courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for wrong type for courseDescription', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: 123, courseRequirement: ''}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for wrong type for courseRequirement', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: 123}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for client supplied studentId', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: '', studentId: 999}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });

    test('returns 400 for client supplied courseId', async () => {
        const coursesBefore = getData().courseArray;
        const response = await fetch('http://localhost:3000/v1/admin/courses/create', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', controlUserSessionId},
            body: JSON.stringify({courseName: 'Data Structures', courseCode: 'COMP2521', courseCredit: 6, finalGrade: 85, courseDescription: '', courseRequirement: '', courseId: 999}),
            signal: AbortSignal.timeout(5000),
        });
        const body = await response.json();
        expect(getData().courseArray).toEqual(coursesBefore);
        expect(response.status).toBe(400);
        expect(body).toHaveProperty('error', expect.any(String));
    });
});

// Test function courseList
describe('courseList tests', () => {
    let studentId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        studentId = findStudentIdFromSession(register.controlUserSessionId);
    });

    test('returns an empty list for a new student', () => {
        const result = courseList(studentId);
        expect(result).toEqual({ courses: [] });
    });

    test('returns all courses for the current student only', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        const first = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 79, 'Description', 'Requirement');
        courseCreate(otherId, 'Data Structures', 'COMP2521', 6, 95, '', '');
        const second = courseCreate(studentId, 'Discrete Mathematics', 'MATH1081', 6, null, '', '');

        const result = courseList(studentId);
        expect(result).toEqual({
            courses: [
                {
                    courseId: first.courseId,
                    courseCode: 'COMP2521',
                    courseName: 'Data Structures',
                    courseCredit: 6,
                    finalGrade: 79,
                },
                {
                    courseId: second.courseId,
                    courseCode: 'MATH1081',
                    courseName: 'Discrete Mathematics',
                    courseCredit: 6,
                    finalGrade: null,
                },
            ],
        });
    });

    test('throws for invalid studentId', () => {
        expect(() => courseList(-1)).toThrow('Invalid studentId');
    });
});

// Test GET /v1/admin/courses/list
describe('GET /v1/admin/courses/list - HTTP layer via requestHelper', () => {
    let studentId: number;
    let controlUserSessionId: string;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        controlUserSessionId = register.controlUserSessionId;
        studentId = findStudentIdFromSession(register.controlUserSessionId);
    });

    test('returns an empty list for a new student', async () => {
        const result = await requestCourseList(controlUserSessionId);
        expect(result.statusCode).toBe(200);
        expect(result.body).toEqual({ courses: [] });
    });

    test('returns all courses for the current student only', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        const first = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 79, 'Description', 'Requirement');
        courseCreate(otherId, 'Data Structures', 'COMP2521', 6, 95, '', '');
        const second = courseCreate(studentId, 'Discrete Mathematics', 'MATH1081', 6, null, '', '');

        const result = await requestCourseList(controlUserSessionId);
        expect(result.statusCode).toBe(200);
        expect(result.body).toEqual({
            courses: [
                {
                    courseId: first.courseId,
                    courseCode: 'COMP2521',
                    courseName: 'Data Structures',
                    courseCredit: 6,
                    finalGrade: 79,
                },
                {
                    courseId: second.courseId,
                    courseCode: 'MATH1081',
                    courseName: 'Discrete Mathematics',
                    courseCredit: 6,
                    finalGrade: null,
                },
            ],
        });
    });

    test('returns 401 for missing session', async () => {
        const response = await requestCourseList('');
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 401 for invalid session', async () => {
        const response = await requestCourseList('-1');
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 401 for logged out session', async () => {
        await requestAdminAuthLogout(controlUserSessionId);
        const response = await requestCourseList(controlUserSessionId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });

    test('returns 401 for session belonging to a missing student', async () => {
        const data = getData();
        data.studentArray = [];
        setData(data);
        const response = await requestCourseList(controlUserSessionId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toHaveProperty('error', expect.any(String));
    });
});

// Test function courseInfo
describe('courseInfo tests', () => {
    let studentId: number;
    let courseId: number;
    let firstCourseId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        studentId = findStudentIdFromSession(register.controlUserSessionId);
        firstCourseId = courseCreate(studentId, 'Programming', 'COMP1511', 6, null, '', '').courseId;
        courseId = courseCreate(
            studentId, 'Data Structures', 'COMP2521', 6, 79, 'Trees and graphs', 'Complete COMP1511'
        ).courseId;
    });

    test('returns full details for the requested course', () => {
        const result = courseInfo(studentId, courseId);
        expect(result).toEqual({
            courses: {
                courseId: courseId,
                courseCode: 'COMP2521',
                courseName: 'Data Structures',
                courseCredit: 6,
                finalGrade: 79,
                courseDescription: 'Trees and graphs',
                courseRequirement: 'Complete COMP1511',
            },
        });
    });

    test('returns null grade and empty description and requirement', () => {
        const result = courseInfo(studentId, firstCourseId);
        expect(result).toMatchObject({
            courses: {
                courseId: firstCourseId,
                finalGrade: null,
                courseDescription: '',
                courseRequirement: '',
            },
        });
    });

    test('denies access to another student even with the same course code', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        courseCreate(otherId, 'Data Structures', 'COMP2521', 6, 95, '', '');
        expect(() => courseInfo(otherId, courseId)).toThrow('course not found');
    });

    test('throws for invalid studentId', () => {
        expect(() => courseInfo(-1, courseId)).toThrow('Invalid studentId');
    });

    test('throws for a course that does not exist', () => {
        expect(() => courseInfo(studentId, courseId + 1)).toThrow('course not found');
    });
});

// Test GET /v1/admin/courses/:courseId
describe('GET /v1/admin/courses/:courseId - HTTP layer via requestHelper', () => {
    let studentId: number;
    let courseId: number;
    let firstCourseId: number;
    let controlUserSessionId: string;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        controlUserSessionId = register.controlUserSessionId;
        studentId = findStudentIdFromSession(register.controlUserSessionId);
        firstCourseId = courseCreate(studentId, 'Programming', 'COMP1511', 6, null, '', '').courseId;
        courseId = courseCreate(
            studentId, 'Data Structures', 'COMP2521', 6, 79, 'Trees and graphs', 'Complete COMP1511'
        ).courseId;
    });

    test('returns full details for the requested course', async () => {
        const result = await requestCourseInfo(controlUserSessionId, courseId);
        expect(result.statusCode).toBe(200);
        expect(result.body).toEqual({
            courses: {
                courseId: courseId,
                courseCode: 'COMP2521',
                courseName: 'Data Structures',
                courseCredit: 6,
                finalGrade: 79,
                courseDescription: 'Trees and graphs',
                courseRequirement: 'Complete COMP1511',
            },
        });
    });

    test('returns null grade and empty description and requirement', async () => {
        const result = await requestCourseInfo(controlUserSessionId, firstCourseId);
        expect(result.statusCode).toBe(200);
        expect(result.body).toMatchObject({
            courses: {
                courseId: firstCourseId,
                finalGrade: null,
                courseDescription: '',
                courseRequirement: '',
            },
        });
    });

    test('denies access to another student even with the same course code', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        courseCreate(otherId, 'Data Structures', 'COMP2521', 6, 95, '', '');
        const response = await requestCourseInfo(other.controlUserSessionId, courseId);
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: 'course not found' });
    });

    test('returns 401 for missing session', async () => {
        const response = await requestCourseInfo('', courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
    });

    test('returns 401 for invalid session', async () => {
        const response = await requestCourseInfo('-1', courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
    });

    test('returns 401 for logged out session', async () => {
        await requestAdminAuthLogout(controlUserSessionId);
        const response = await requestCourseInfo(controlUserSessionId, courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
    });

    test('returns 401 for missing student', async () => {
        const data = getData();
        data.studentArray = [];
        setData(data);
        const response = await requestCourseInfo(controlUserSessionId, courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
    });

    test('returns 404 for missing course', async () => {
        const response = await requestCourseInfo(controlUserSessionId, courseId + 1);
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: 'course not found' });
    });
});

// Test function courseInfoUpdate
describe('courseInfoUpdate tests', () => {
    let studentId: number;
    let courseId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        studentId = findStudentIdFromSession(register.controlUserSessionId);
        courseId = courseCreate(studentId, 'Programming', 'COMP1511', 6, 79, 'Basics', 'None').courseId;
    });

    test('updates one field and keeps all other details', () => {
        const result = courseInfoUpdate(studentId, courseId, { finalGrade: 0 });
        expect(result).toEqual({});
        expect(courseInfo(studentId, courseId).courses).toEqual({
            courseId,
            courseName: 'Programming',
            courseCode: 'COMP1511',
            courseCredit: 6,
            finalGrade: 0,
            courseDescription: 'Basics',
            courseRequirement: 'None',
        });
    });

    test('updates multiple fields and clears optional details', () => {
        courseInfoUpdate(studentId, courseId, {
            courseName: '  Data Structures  ',
            courseCode: ' comp2521 ',
            courseCredit: 12,
            finalGrade: null,
            courseDescription: '',
            courseRequirement: '',
        });
        expect(courseInfo(studentId, courseId).courses).toEqual({
            courseId,
            courseName: 'Data Structures',
            courseCode: 'COMP2521',
            courseCredit: 12,
            finalGrade: null,
            courseDescription: '',
            courseRequirement: '',
        });
    });

    test('allows the current course code in lowercase', () => {
        courseInfoUpdate(studentId, courseId, { courseCode: 'comp1511' });
        expect(courseInfo(studentId, courseId).courses.courseCode).toBe('COMP1511');
    });

    test('rejects a duplicate code belonging to the same student', () => {
        courseCreate(studentId, 'Data Structures', 'COMP2521', 6, null, '', '');
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { courseCode: ' comp2521 ' }))
            .toThrow('course already exist');
        expect(getData().courseArray).toEqual(before);
    });

    test('allows a code belonging to another student without changing their course', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        const otherCourse = courseCreate(otherId, 'Data Structures', 'COMP2521', 6, null, '', '');
        const before = courseInfo(otherId, otherCourse.courseId);
        courseInfoUpdate(studentId, courseId, { courseCode: 'COMP2521' });
        expect(courseInfo(studentId, courseId).courses.courseCode).toBe('COMP2521');
        expect(courseInfo(otherId, otherCourse.courseId)).toEqual(before);
    });

    test('rejects updates to another student\'s course', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        expect(() => courseInfoUpdate(otherId, courseId, { finalGrade: 100 })).toThrow('course not found');
        expect(courseInfo(studentId, courseId).courses.finalGrade).toBe(79);
    });

    test('rejects invalid studentId', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(-1, courseId, { finalGrade: 85 }))
            .toThrow('Invalid studentId');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects missing course', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId + 1, { finalGrade: 85 }))
            .toThrow('course not found');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects empty updates', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, {}))
            .toThrow('No fields provided');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects changing studentId', () => {
        const updates = { studentId: -1, finalGrade: 90 };
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, updates))
            .toThrow('Invalid field');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects changing courseId', () => {
        const updates = { courseId: -1, finalGrade: 90 };
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, updates))
            .toThrow('Invalid field');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects invalid name', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { courseName: '   ' }))
            .toThrow('Invalid course name');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects invalid code', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { courseCode: 'COMP@' }))
            .toThrow('Invalid course code');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects invalid credit', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { courseCredit: -1 }))
            .toThrow('Invalid course credit');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects invalid grade', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { finalGrade: 101 }))
            .toThrow('Invalid final grade');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects invalid description', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { courseDescription: 'a'.repeat(301) }))
            .toThrow('Invalid course description');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects all changes when the last field is invalid', () => {
        const before = getData().courseArray;
        expect(() => courseInfoUpdate(studentId, courseId, { courseName: 'Changed', courseRequirement: 'a'.repeat(301) }))
            .toThrow('Invalid course requirement');
        expect(getData().courseArray).toEqual(before);
    });
});

// Test PATCH /v1/admin/courses/:courseId - HTTP layer via requestHelper
describe('PATCH /v1/admin/courses/:courseId - HTTP layer via requestHelper', () => {
    let controlUserSessionId: string;
    let courseId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        controlUserSessionId = register.controlUserSessionId;
        const studentId = findStudentIdFromSession(controlUserSessionId);
        courseCreate(studentId, 'Programming', 'COMP1511', 6, null, '', '');
        courseId = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 79, 'Trees', 'COMP1511').courseId;
    });

    test('returns 200 and changes only the requested field', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { finalGrade: 0 });
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({});

        const details = await requestCourseInfo(controlUserSessionId, courseId);
        expect(details.statusCode).toBe(200);
        expect(details.body.courses).toEqual({
            courseId,
            courseName: 'Data Structures',
            courseCode: 'COMP2521',
            courseCredit: 6,
            finalGrade: 0,
            courseDescription: 'Trees',
            courseRequirement: 'COMP1511',
        });
        expect(getData().courseArray[0]).toEqual(before[0]);
    });

    test('returns 200 for multiple changes including cleared fields', async () => {
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, {
            courseName: '  Algorithms  ',
            courseCode: ' comp3121 ',
            courseCredit: 12,
            finalGrade: null,
            courseDescription: '',
            courseRequirement: '',
        });
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({});

        const details = await requestCourseInfo(controlUserSessionId, courseId);
        expect(details.statusCode).toBe(200);
        expect(details.body.courses).toEqual({
            courseId,
            courseName: 'Algorithms',
            courseCode: 'COMP3121',
            courseCredit: 12,
            finalGrade: null,
            courseDescription: '',
            courseRequirement: '',
        });
    });

    test('returns 401 for missing session', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate('', courseId, { finalGrade: 90 });
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 401 for invalid session', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate('invalid', courseId, { finalGrade: 90 });
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 401 for logged out session', async () => {
        const logout = await requestAdminAuthLogout(controlUserSessionId);
        expect(logout.statusCode).toBe(200);
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { finalGrade: 90 });
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 401 for missing student', async () => {
        const data = getData();
        data.studentArray = [];
        setData(data);
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { finalGrade: 90 });
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 404 for another student accessing the course', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(other.controlUserSessionId, courseId, { finalGrade: 90 });
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 404 for missing course', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId + 1, { finalGrade: 90 });
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for fractional courseId', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId + 0.5, { finalGrade: 90 });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for unsafe courseId', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, Number.MAX_SAFE_INTEGER + 1, { finalGrade: 90 });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for empty updates', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, {});
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for duplicate normalised code', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { courseCode: ' comp1511 ' });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for invalid grade', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { finalGrade: 101 });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for negative credit', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { courseCredit: -1 });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for blank name', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { courseName: '   ' });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for invalid code', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { courseCode: 'COMP@' });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for long description', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { courseDescription: 'a'.repeat(301) });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for invalid requirement without saving earlier changes', async () => {
        const before = getData().courseArray;
        const response = await requestCourseInfoUpdate(controlUserSessionId, courseId, { courseName: 'Changed', courseRequirement: 'a'.repeat(301) });
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    // Send invalid JSON field types and forbidden fields directly, outside the typed helper.
    test.each([
        ['studentId', { studentId: 1, finalGrade: 90 }],
        ['courseId', { courseId: 1, finalGrade: 90 }],
        ['unknown field', { notes: 'Extra' }],
        ['array body', []],
        ['string credit', { courseCredit: '6' }],
        ['string grade', { finalGrade: '90' }],
        ['numeric name', { courseName: 123 }],
        ['numeric code', { courseCode: 123 }],
        ['null description', { courseDescription: null }],
        ['null requirement', { courseRequirement: null }],
    ])('returns 400 for %s', async (_label, updates) => {
        const before = getData().courseArray;
        const response = await fetch(`http://localhost:3000/v1/admin/courses/${courseId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', controlUserSessionId },
            body: JSON.stringify(updates),
            signal: AbortSignal.timeout(5000),
        });
        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });
});

// Test function courseRemove
describe('courseRemove tests', () => {
    let studentId: number;
    let courseId: number;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        studentId = findStudentIdFromSession(register.controlUserSessionId);
        courseCreate(studentId, 'Programming', 'COMP1511', 6, null, '', '');
        courseId = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 79, 'Trees', 'COMP1511').courseId;
    });

    test('removes only the selected course and preserves another student\'s matching code', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        courseCreate(otherId, 'Data Structures', 'COMP2521', 6, 95, '', '');
        const before = getData().courseArray;
        expect(courseRemove(studentId, courseId)).toEqual({});
        expect(() => courseInfo(studentId, courseId)).toThrow('course not found');
        expect(getData().courseArray).toEqual([before[0], before[2]]);
    });

    test('rejects invalid studentId', () => {
        const before = getData().courseArray;
        expect(() => courseRemove(-1, courseId)).toThrow('Invalid studentId');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects unknown course', () => {
        const before = getData().courseArray;
        expect(() => courseRemove(studentId, courseId + 1)).toThrow('Course not found');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects another student attempting deletion', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        const before = getData().courseArray;
        expect(() => courseRemove(otherId, courseId)).toThrow('Course not found');
        expect(getData().courseArray).toEqual(before);
    });

    test('rejects repeated deletion', () => {
        courseRemove(studentId, courseId);
        const before = getData().courseArray;
        expect(() => courseRemove(studentId, courseId)).toThrow('Course not found');
        expect(getData().courseArray).toEqual(before);
    });
});

// Test DELETE /v1/admin/courses/:courseId
describe('DELETE /v1/admin/courses/:courseId - HTTP layer via requestHelper', () => {
    let studentId: number;
    let courseId: number;
    let controlUserSessionId: string;

    beforeEach(async () => {
        const register = await adminAuthRegister(
            'z5678705@unsw.edu.au', 'abc123~!@', 'Alan', 'Guo', 'Computer Science', 20, 'UNSW'
        );
        controlUserSessionId = register.controlUserSessionId;
        studentId = findStudentIdFromSession(register.controlUserSessionId);
        courseCreate(studentId, 'Programming', 'COMP1511', 6, null, '', '');
        courseId = courseCreate(studentId, 'Data Structures', 'COMP2521', 6, 79, 'Trees', 'COMP1511').courseId;
    });

    test('removes only the selected course and preserves another student\'s matching code', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const otherId = findStudentIdFromSession(other.controlUserSessionId);
        courseCreate(otherId, 'Data Structures', 'COMP2521', 6, 95, '', '');
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, courseId);
        expect(response.statusCode).toBe(200);
        expect(response.body).toEqual({});
        const details = await requestCourseInfo(controlUserSessionId, courseId);
        expect(details.statusCode).toBe(404);
        expect(getData().courseArray).toEqual([before[0], before[2]]);
    });

    test('returns 401 for missing session', async () => {
        const before = getData().courseArray;
        const response = await requestCourseRemove('', courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 401 for invalid session', async () => {
        const before = getData().courseArray;
        const response = await requestCourseRemove('invalid', courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 401 for logged out session', async () => {
        const logout = await requestAdminAuthLogout(controlUserSessionId);
        expect(logout.statusCode).toBe(200);
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 401 for missing student', async () => {
        const data = getData();
        data.studentArray = [];
        setData(data);
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, courseId);
        expect(response.statusCode).toBe(401);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for non-numeric courseId', async () => {
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, NaN);
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for fractional courseId', async () => {
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, courseId + 0.5);
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 400 for unsafe courseId', async () => {
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, Number.MAX_SAFE_INTEGER + 1);
        expect(response.statusCode).toBe(400);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 404 for unknown course', async () => {
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, courseId + 1);
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 404 for another student attempting deletion', async () => {
        const other = await adminAuthRegister(
            'z5678706@unsw.edu.au', 'abc123~!@', 'Jack', 'Cheng', 'Computer Science', 20, 'UNSW'
        );
        const before = getData().courseArray;
        const response = await requestCourseRemove(other.controlUserSessionId, courseId);
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });

    test('returns 404 for repeated deletion', async () => {
        const first = await requestCourseRemove(controlUserSessionId, courseId);
        expect(first.statusCode).toBe(200);
        const before = getData().courseArray;
        const response = await requestCourseRemove(controlUserSessionId, courseId);
        expect(response.statusCode).toBe(404);
        expect(response.body).toEqual({ error: expect.any(String) });
        expect(getData().courseArray).toEqual(before);
    });
});
