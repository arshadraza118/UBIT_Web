
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Semester, Course } from '@/components/results/ResultsTable';

// Generate PDF for a single semester
export const generateSemesterPDF = (semester: Semester): void => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.text('Semester Results', 14, 20);
  
  // Add semester info
  doc.setFontSize(12);
  doc.text(`Semester: ${semester.name}`, 14, 30);
  doc.text(`Year: ${semester.year}`, 14, 37);
  doc.text(`GPA: ${semester.gpa.toFixed(2)}`, 14, 44);
  
  // Add courses table
  const tableData = semester.courses.map(course => [
    course.code,
    course.name,
    course.credits.toString(),
    course.grade,
    course.gradePoint.toFixed(1),
    course.teacherComments || 'No comments'
  ]);
  
  autoTable(doc, {
    startY: 55,
    head: [['Code', 'Course Name', 'Credits', 'Grade', 'Grade Points', 'Teacher Comments']],
    body: tableData,
    headStyles: { fillColor: [100, 100, 100] },
    didDrawPage: (data) => {
      // Add footer
      doc.setFontSize(10);
      doc.text('Generated on ' + new Date().toLocaleDateString(), 14, doc.internal.pageSize.height - 10);
    }
  });
  
  // Save PDF
  doc.save(`${semester.name.replace(/\s+/g, '_')}_Results.pdf`);
};

// Generate PDF for all semesters (transcript)
export const generateTranscriptPDF = (semesters: Semester[]): void => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(20);
  doc.text('Academic Transcript', 14, 20);
  
  // Calculate CGPA
  const totalCredits = semesters.reduce(
    (acc, semester) => acc + semester.courses.reduce((sum, course) => sum + course.credits, 0), 0
  );
  
  const totalGradePoints = semesters.reduce(
    (acc, semester) => acc + semester.courses.reduce(
      (sum, course) => sum + (course.gradePoint * course.credits), 0), 0
  );
  
  const cgpa = totalGradePoints / totalCredits;
  
  // Add student info
  doc.setFontSize(12);
  doc.text(`CGPA: ${cgpa.toFixed(2)}`, 14, 30);
  doc.text(`Total Credits: ${totalCredits}`, 14, 37);
  
  let yPosition = 55;
  
  // For each semester
  semesters.forEach((semester, index) => {
    // Add semester header
    doc.setFontSize(14);
    doc.text(`${semester.name} (GPA: ${semester.gpa.toFixed(2)})`, 14, yPosition);
    
    // Add courses table
    const tableData = semester.courses.map(course => [
      course.code,
      course.name,
      course.credits.toString(),
      course.grade,
      course.gradePoint.toFixed(1)
    ]);
    
    autoTable(doc, {
      startY: yPosition + 5,
      head: [['Code', 'Course Name', 'Credits', 'Grade', 'Points']],
      body: tableData,
      headStyles: { fillColor: [100, 100, 100] },
      margin: { bottom: 25 }
    });
    
    // Update position for next semester
    // @ts-ignore - this is a known issue with jsPDF types
    yPosition = doc.lastAutoTable.finalY + 20;
    
    // Add new page if needed
    if (yPosition > doc.internal.pageSize.height - 40 && index < semesters.length - 1) {
      doc.addPage();
      yPosition = 20;
    }
  });
  
  // Add footer
  doc.setFontSize(10);
  doc.text('Official Academic Transcript - Generated on ' + new Date().toLocaleDateString(), 14, doc.internal.pageSize.height - 10);
  
  // Save PDF
  doc.save('Complete_Academic_Transcript.pdf');
};

// Generate PDF for current semester results with grades only
export const generateCurrentSemesterPDF = (semester: Semester): void => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.text('Current Semester Results', 14, 20);
  
  // Add semester info
  doc.setFontSize(12);
  doc.text(`Semester: ${semester.name}`, 14, 30);
  doc.text(`Year: ${semester.year}`, 14, 37);
  doc.text(`GPA: ${semester.gpa.toFixed(2)}`, 14, 44);
  
  // Simple grades table
  const tableData = semester.courses.map(course => [
    course.code,
    course.name,
    course.credits.toString(),
    course.grade
  ]);
  
  autoTable(doc, {
    startY: 55,
    head: [['Code', 'Course Name', 'Credits', 'Grade']],
    body: tableData,
    headStyles: { fillColor: [100, 100, 100] }
  });
  
  // Save PDF
  doc.save(`${semester.name.replace(/\s+/g, '_')}_Grades.pdf`);
};
