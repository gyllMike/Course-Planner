import { getData, setData, type DataStore } from "./dataStore.js";
import { courseCodeValidity, courseCreditValidity, courseDescriptionValidity, courseIdGen, courseNameValidity, courseRequirementValidity, finalGradeValidity } from "./helper.js";
import createHttpError from 'http-errors';

/**
 * Create a Course
 * @param studentId 
 * @param courseName 
 * @param courseCode 
 * @param courseCredit 
 * @param finalGrade 
 * @param courseDescription 
 * @param courseRequirement 
 * @returns courseId
 */
export function courseCreate(
    studentId: number,
    courseName:string, 
    courseCode: string, 
    courseCredit: number, 
    finalGrade: number | null,
    courseDescription: string,
    courseRequirement: string): { courseId: number } {

    courseName = courseName.trim();
    if (!courseNameValidity(courseName)) {
        throw createHttpError(400, 'Invalid CourseName');
    }

    if (!courseCodeValidity(courseCode)) {
        throw createHttpError(400, 'Invalid CourseCode');
    }
    courseCode = courseCode.toUpperCase();

    if (!courseCreditValidity(courseCredit)) {
        throw createHttpError(400, 'Invalid CourseCredit');
    }

    if (!finalGradeValidity(finalGrade)) {
        throw createHttpError(400, 'Invalid finalGrade');
    }

    if (!courseDescriptionValidity(courseDescription)) {
        throw createHttpError(400, 'Invalid courseDescription');
    }

    if (!courseRequirementValidity(courseRequirement)) {
        throw createHttpError(400, 'Invalid courseRequirement');
    }

    const courseId = courseIdGen();
    const data: DataStore = getData();

    const studentSpecificDetail = data.studentArray.find(f => f.student.studentId === studentId);
    if (!studentSpecificDetail) {
        throw createHttpError(401, 'Invalid studentId');
    }

    const courseSpecificDetail = data.courseArray.some(f => f.course.studentId === studentId && f.course.courseCode === courseCode);
    if (courseSpecificDetail) {
        throw createHttpError(400, 'Course already exists');
    }

    data.courseArray.push({
        course: {
            courseId: courseId,
            studentId: studentId,
            courseName: courseName,
            courseCode: courseCode,
            courseCredit: courseCredit,
            finalGrade: finalGrade,
            courseDescription: courseDescription,
            courseRequirement: courseRequirement
        }
    });

    setData(data);

    return {courseId: courseId};
}

/**
 * 
 * @param studentId 
 * @returns An An object containing the courseId, course code, course name, course credit, final grade
 */
export function courseList(studentId: number): {
    courses: {
        courseId: number;
        courseCode: string;
        courseName: string;
        courseCredit: number;
        finalGrade: number | null;
    }[];
} {

    const data = getData();
    const studentExists = data.studentArray.some(f => f.student.studentId === studentId);
    if (!studentExists) {
        throw createHttpError(401, 'Invalid studentId');
    }

    const courseInfo = data.courseArray
    .filter(f => f.course.studentId === studentId)
    .map(f => ({
        courseId: f.course.courseId,
        courseCode: f.course.courseCode,
        courseName: f.course.courseName,
        courseCredit: f.course.courseCredit,
        finalGrade: f.course.finalGrade,
    }));

    return { courses: courseInfo };
}


/**
 * 
 * @param studentId 
 * @param courseId 
 * @returns 
 */
export function courseInfo(studentId: number, courseId: number): {courses:
    {
        courseId: number;
        courseCode: string;
        courseName: string;
        courseCredit: number;
        finalGrade: number | null;
        courseDescription: string;
        courseRequirement: string;
    }
} {
    const data = getData();


    const ifStuExist = data.studentArray.some(f => f.student.studentId === studentId);
    if (!ifStuExist) {
        throw createHttpError(401, 'Invalid studentId');
    }

    const courseInfo = data.courseArray.find(f => f.course.studentId === studentId && f.course.courseId === courseId);
    if (!courseInfo) {
        throw createHttpError(404, 'course not found');
    }

    return {
        courses:
        {
            courseId: courseId,
            courseCode: courseInfo.course.courseCode,
            courseName: courseInfo.course.courseName,
            courseCredit: courseInfo.course.courseCredit,
            finalGrade: courseInfo.course.finalGrade,
            courseDescription: courseInfo.course.courseDescription,
            courseRequirement: courseInfo.course.courseRequirement,
        },
    };
}
