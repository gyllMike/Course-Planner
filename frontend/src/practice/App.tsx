import { useState, type ReactNode } from 'react';
import './App.css';
import LoginForm from './LoginForm';

interface CourseSummary {
    courseId: number;
    courseCode: string;
    courseName: string;
    courseCredit: number;
    finalGrade: number | null;
}

interface CourseDetail extends CourseSummary {
    courseDescription: string;
    courseRequirement: string;
}

interface CourseRowProps {
    course: CourseDetail;
    showDetails: boolean;
    onToggle: (courseId: number) => void;
}

// 本地模拟数据，课程介绍和要求仅用于练习
const courses: CourseDetail[] = [
    {
        courseId: 101,
        courseCode: 'COMP2521',
        courseName: 'Data Structures and Algorithms',
        courseCredit: 6,
        finalGrade: 79,
        courseDescription: 'Learn about trees, graphs and algorithms.',
        courseRequirement: 'Basic C programming knowledge.'
    },
    {
        courseId: 102,
        courseCode: 'COMP1531',
        courseName: 'Software Engineering Fundamentals',
        courseCredit: 6,
        finalGrade: null,
        courseDescription: 'Build and test a web API as part of a team.',
        courseRequirement: 'Basic programming skills and familiarity with Git.'
    },
    {
        courseId: 103,
        courseCode: 'COMP2511',
        courseName: 'Object Oriented Design',
        courseCredit: 6,
        finalGrade: 0,
        courseDescription: 'Design Java applications using classes and interfaces.',
        courseRequirement: 'Experience with programming and data structures.'
    },
    {
        courseId: 104,
        courseCode: 'COMP3331',
        courseName: 'Computer Networks',
        courseCredit: 6,
        finalGrade: 66,
        courseDescription: 'Explore how TCP, UDP and HTTP work.',
        courseRequirement: 'Basic programming and command-line skills.'
    }
];

function CourseRow(props: CourseRowProps) {
    const course = props.course;
    const showDetails = props.showDetails;

    // 点击时把当前课程的 ID 传给父组件
    function handleViewDetails() {
        props.onToggle(course.courseId);
    }

    let displayGrade: number | string;

    if (course.finalGrade === null) {
        displayGrade = 'Pending';
    } else {
        displayGrade = course.finalGrade;
    }

    let buttonText = 'View Details';
    let details: ReactNode = null;

    if (showDetails) {
        buttonText = 'Hide Details';

        details = (
            <tr>
                <td colSpan={6}>
                    <h3>Description</h3>
                    <p>{course.courseDescription}</p>

                    <h3>Requirement</h3>
                    <p>{course.courseRequirement}</p>
                </td>
            </tr>
        );
    }

    return (
        <>
            <tr>
                <td>{course.courseId}</td>
                <td>{course.courseCode}</td>
                <td>{course.courseName}</td>
                <td>{course.courseCredit}</td>
                <td>{displayGrade}</td>
                <td>
                    <button
                        type="button"
                        onClick={handleViewDetails}
                        aria-expanded={showDetails}
                    >
                        {buttonText}
                    </button>
                </td>
            </tr>

            {details}
        </>
    );
}

function App() {
    // 只记录当前展开的课程 ID，null 表示全部收起
    const [expandedCourseId, setExpandedCourseId] =
        useState<number | null>(null);

    function handleToggle(courseId: number) {
        setExpandedCourseId(previousId => {
            if (previousId === courseId) {
                return null;
            }

            return courseId;
        });
    }

    function handleCollapseAll() {
        setExpandedCourseId(null);
    }

    let courseRows: ReactNode;

    if (courses.length === 0) {
        courseRows = (
            <tr>
                <td colSpan={6}>No courses yet</td>
            </tr>
        );
    } else {
        courseRows = courses.map(course => (
            <CourseRow
                key={course.courseId}
                course={course}
                showDetails={expandedCourseId === course.courseId}
                onToggle={handleToggle}
            />
        ));
    }

    return (
        <div>
            <h1>Course Planner</h1>
            <LoginForm />
            <h2>My Courses</h2>

            <button
                type="button"
                onClick={handleCollapseAll}
                disabled={expandedCourseId === null}
            >
                Collapse All
            </button>

            <table className="course-table">
                <thead>
                    <tr>
                        <th scope="col">Course ID</th>
                        <th scope="col">Course Code</th>
                        <th scope="col">Course Name</th>
                        <th scope="col">Credits</th>
                        <th scope="col">Final Grade</th>
                        <th scope="col">Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {courseRows}
                </tbody>
            </table>
        </div>
    );
}

export default App;