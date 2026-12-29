import './App.css'
import type { ReactNode } from 'react';

interface CourseSummary {
  courseId: number;
  courseCode: string;
  courseName: string;
  courseCredit: number;
  finalGrade: number | null;
}

interface CourseRowProps {
  course: CourseSummary;
}

// 便捷性创捷一个课程栏
function CourseRow(props: CourseRowProps) {

    const course = props.course;

    let displayGrade: number | string;

    if (course.finalGrade === null) {
        displayGrade = 'Pending';
    } else {
        displayGrade = course.finalGrade;
    }

    function handleViewDetails() {
        alert(course.courseName);
    }

    return (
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
                >
                    View Details
                </button>
            </td>
        </tr>
    );
}

function App() {

    const COMP2521: CourseSummary = {
        courseId: 101,
        courseCode: 'COMP2521',
        courseName: 'Data Structures and Algorithms',
        courseCredit: 6,
        finalGrade: 79
    };

    const COMP1531: CourseSummary = {
        courseId: 102,
        courseCode: 'COMP1531',
        courseName: 'Software Engineering Fundamentals',
        courseCredit: 6,
        finalGrade: null
    };


    const COMP2511: CourseSummary = {
        courseId: 103,
        courseCode: 'COMP2511	',
        courseName: 'Object Oriented Design	',
        courseCredit: 6,
        finalGrade: 0
    };


  const COMP3331: CourseSummary = {
    courseId: 104,
    courseCode: 'COMP3331',
    courseName: 'Computer Networks',
    courseCredit: 6,
    finalGrade: 66
  };

  const courses: CourseSummary[] = [
    COMP2521,
    COMP1531,
    COMP2511,
    COMP3331
  ];

  let courseRows: ReactNode;

  if (courses.length === 0) {
      courseRows = (
          <tr>
              <td colSpan={6}>No courses yet</td>
          </tr>
      );
  } else {
      courseRows = courses.map(course => {
          return (
              <CourseRow
                  key={course.courseId}
                  course={course}
              />
          );
      });
  }

  return (
        <div>
            <h1>Course Planner</h1>
            <h2>My Courses</h2>

            <table className="course-table">
                <thead>
                    <tr>
                        <td>Course ID</td>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Final Grade</th>
                        <th>Actions</th>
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
