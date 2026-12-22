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