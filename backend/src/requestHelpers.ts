import type { CourseUpdate } from "./dataStore.js";

const SERVER_URL = 'http://localhost:3000';
const TIMEOUT_MS = 5 * 1000;

/**
 * Send POST '/v1/admin/auth/register' request
 * 
 * @param email        
 * @param password     
 * @param nameFirst    
 * @param nameLast     
 * @param programName  
 * @param age        
 * @param school
 *   
 * @returns The HTTP status code and leith response body
 */
export async function requestAdminAuthRegister(
        email: string, 
        password: string, 
        nameFirst: string, 
        nameLast: string, 
        programName: string, 
        age: number,
        school: string
    ) {
    const res = await fetch(SERVER_URL + '/v1/admin/auth/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email,
            password,
            nameFirst,
            nameLast,
            programName,
            age,
            school,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

/**
 * Send POST '/v1/admin/auth/login' request
 *
 * @param email
 * @param password
 * @returns The HTTP status code and leith response body
 */
export async function requestAdminAuthLogin(email: string, password: string) {
    const res = await fetch(SERVER_URL + '/v1/admin/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email,
            password,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

/**
 * Send GET '/v1/admin/studentuser/details'
 * 
 * @param controlUserSessionId
 * 
 * @returns The HTTP status code and leith response body
 */
export async function requestAdminStudentUserDetails(controlUserSessionId: string, includeNameParts = false) {
    const query = includeNameParts ? '?includeNameParts=true' : '';
    const res = await fetch(SERVER_URL + '/v1/admin/studentuser/details' + query, {
        method: 'GET',
        headers: { controlUserSessionId },
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

/**
 * Send PUT '/v1/admin/studentuser/details'
 * 
 * @param controlUserSessionId
 * 
 * @returns The HTTP status code and leith response body
 */
export async function requestAdminStudentDetailsUpdate(controlUserSessionId: string, 
    email: string, 
    nameFirst: string, 
    nameLast: string, 
    age: number, 
    programName: string, 
    school: string
) {

    const res = await fetch(SERVER_URL + '/v1/admin/studentuser/details', {
        method: 'PUT',
        headers: { 
            'Content-Type': 'application/json',
            controlUserSessionId 
        },
        body: JSON.stringify({
            email, 
            nameFirst,
            nameLast, 
            age, 
            programName,
            school,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

/**
 * Send PUT '/v1/admin/studentuser/details'
 * 
 * @param controlUserSessionId
 * 
 * @returns The HTTP status code and leith response body
 */
export async function requestAdminStudentUserPasswordUpdate(controlUserSessionId: string, oldPassword: string, newPassword: string) {
    const res = await fetch(SERVER_URL + '/v1/admin/studentuser/password', {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            controlUserSessionId 
        },
        body: JSON.stringify({
            oldPassword,
            newPassword,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

/**
 * Send POST '/v1/admin/auth/logout'
 * 
 * @param controlUserSessionId
 * 
 * @returns The HTTP status code and leith response body
 */
export async function requestAdminAuthLogout(controlUserSessionId: string) {

    const res = await fetch(SERVER_URL + '/v1/admin/auth/logout', {
        method: 'POST',
        headers: { controlUserSessionId },
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

/**
* Send POST '/v1/admin/courses/create'  
 * 
 *
 * @param controlUserSessionId 
 * @param courseName 
 * @param courseCode 
 * @param courseCredit 
 * @param finalGrade 
 * @param courseDescription 
 * @param courseRequirement 
 * @returns The HTTP status code and leith response body
 */
export async function requestCourseCreate(
        controlUserSessionId: string,
        courseName:string, 
        courseCode: string, 
        courseCredit: number, 
        finalGrade: number | null,
        courseDescription: string,
        courseRequirement: string
    ) {
    const res = await fetch(SERVER_URL + '/v1/admin/courses/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', controlUserSessionId, },
        body: JSON.stringify({
            courseName,
            courseCode,
            courseCredit,
            finalGrade,
            courseDescription,
            courseRequirement,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}


export async function requestCourseList(controlUserSessionId: string) {
    const res = await fetch(SERVER_URL + '/v1/admin/courses/list', {
        method: 'GET',
        headers: { controlUserSessionId },
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

export async function requestCourseInfo(controlUserSessionId: string, courseId: number) {
    const res = await fetch(`${SERVER_URL}/v1/admin/courses/${courseId}`, {
        method: 'GET',
        headers: { controlUserSessionId },
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

export async function requestCourseInfoUpdate(controlUserSessionId: string, courseId: number, updates: CourseUpdate) {
    const res = await fetch(`${SERVER_URL}/v1/admin/courses/${courseId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', controlUserSessionId, },
        body: JSON.stringify(updates),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}

export async function requestCourseRemove(controlUserSessionId: string, courseId: number) {
    const res = await fetch(`${SERVER_URL}/v1/admin/courses/${courseId}`, {
        method: 'DELETE',
        headers: {controlUserSessionId, },
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    return {
        statusCode: res.status,
        body: await res.json(),
    };
}
