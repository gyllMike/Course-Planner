import { getData, setData, type CourseUpdate, type DataStore } from "./dataStore.js";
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

export function courseInfoUpdate(
    studentId: number, 
    courseId: number, 
    updates: CourseUpdate
): Record<string, never> {

    const data = getData();

    const allowedFields = [
        'courseName',
        'courseCode',
        'courseCredit',
        'finalGrade',
        'courseDescription',
        'courseRequirement'
    ];

    if (typeof updates !== 'object' ||
        updates === null ||
        Array.isArray(updates)) {
        throw createHttpError(400, 'Invalid updates');
    }

    // 获取对象中的所有属性名称，fields 为一个数组
    const fields = Object.keys(updates);
    if (fields.length === 0) {
        throw createHttpError(400, 'No fields provided');
    }

    // 遍历fields， 检查数组中包含的元素是否合规: 必须是allow fields的元素
    const hasInvalidField = fields.some(field => !allowedFields.includes(field));

    if (hasInvalidField) {
        throw createHttpError(400, 'Invalid field');
    }

    const ifStuExist = data.studentArray.some(f => f.student.studentId === studentId);
    if (!ifStuExist) {
        throw createHttpError(401, 'Invalid studentId');
    }

    const courseInfo = data.courseArray.find(f => f.course.studentId === studentId && f.course.courseId === courseId);
    if (!courseInfo) {
        throw createHttpError(404, 'course not found');
    }

    const updatedCourse = { ...courseInfo.course}

    if (updates.courseName !== undefined) {
        if (typeof updates.courseName !== 'string') {
            throw createHttpError(400, 'Invalid course name');
        }

        const name = updates.courseName.trim();

        if (!courseNameValidity(name)) {
            throw createHttpError(400, 'Invalid course name');
        }

        updatedCourse.courseName = name;
    }

    if (updates.courseCode !== undefined) {
        if (typeof updates.courseCode !== 'string') {
            throw createHttpError(400, 'Invalid course code');
        }

        const code = updates.courseCode.trim().toUpperCase();

        if (!courseCodeValidity(code)) {
            throw createHttpError(400, 'Invalid course code');
        }

        const isConflic = data.courseArray.some(f => f.course.studentId === studentId
                                            && f.course.courseId !== courseId
                                            && f.course.courseCode === code);

        if (isConflic) {
            throw createHttpError(400, 'course already exist');
        }

        updatedCourse.courseCode = code;
    }

    if (updates.courseCredit !== undefined) {
        if (typeof updates.courseCredit !== 'number') {
            throw createHttpError(400, 'Invalid course credit');
        }

        const credit = updates.courseCredit;

        if (!courseCreditValidity(credit)) {
            throw createHttpError(400, 'Invalid course credit');
        }

        updatedCourse.courseCredit = credit;
    }


    if (updates.finalGrade !== undefined) {
        if (updates.finalGrade !== null && typeof updates.finalGrade !== 'number') {
            throw createHttpError(400, 'Invalid final grade');
        }

        const grade = updates.finalGrade;

        if (!finalGradeValidity(grade)) {
            throw createHttpError(400, 'Invalid final grade');
        }

        updatedCourse.finalGrade = grade;
    }

    if (updates.courseDescription !== undefined) {
        if (typeof updates.courseDescription !== 'string') {
            throw createHttpError(400, 'Invalid courseDescription');
        }

        const description = updates.courseDescription;

        if (!courseDescriptionValidity(description)) {
            throw createHttpError(400, 'Invalid course description');
        }

        updatedCourse.courseDescription = description;
    }

    if (updates.courseRequirement !== undefined) {
        if (typeof updates.courseRequirement !== 'string') {
            throw createHttpError(400, 'Invalid course requirement');
        }

        const requirement = updates.courseRequirement;

        if (!courseRequirementValidity(requirement)) {
            throw createHttpError(400, 'Invalid course requirement');
        }

        updatedCourse.courseRequirement = requirement;
    }

    courseInfo.course = updatedCourse;
    setData(data);

    return {};
}

export function courseRemove(studentId: number, courseId: number): Record<string, never> {

    const data = getData();

    const isStuExist = data.studentArray.some(f => f.student.studentId === studentId);
    if (!isStuExist) {
        throw createHttpError(401, 'Invalid studentId');
    }
   
    const findIdx = data.courseArray.findIndex(i => i.course.courseId === courseId && i.course.studentId === studentId);

    if (findIdx === -1) {
        throw createHttpError(404, 'Course not found');
    }

    data.courseArray.splice(findIdx, 1);
    setData(data);
    return {};
}