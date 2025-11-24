import { jsPDF } from 'jspdf';
import { Collection, Payment, Child, Parent, Class } from '../types';
import { storage } from './storage';

export const generateCollectionPDF = (
  collection: Collection,
  payments: Payment[],
  children: Child[]
) => {
  const doc = new jsPDF();
  const classData = storage.getClasses().find(c => c.id === collection.classId);
  
  // Title
  doc.setFontSize(18);
  doc.text('Collection Payment Report', 20, 20);
  
  // Collection Details
  doc.setFontSize(12);
  doc.text(`Collection: ${collection.name}`, 20, 35);
  doc.text(`Class: ${classData?.name || 'Unknown'}`, 20, 45);
  doc.text(`Amount per Child: $${collection.amountPerChild.toFixed(2)}`, 20, 55);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 65);
  
  if (collection.dueDate) {
    doc.text(`Due Date: ${new Date(collection.dueDate).toLocaleDateString()}`, 20, 75);
  }
  
  // Payment Summary
  const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpected = children.length * collection.amountPerChild;
  
  doc.text(`Total Expected: $${totalExpected.toFixed(2)}`, 20, 90);
  doc.text(`Total Collected: $${totalCollected.toFixed(2)}`, 20, 100);
  doc.text(`Remaining: $${(totalExpected - totalCollected).toFixed(2)}`, 20, 110);
  
  // Payments Table
  doc.setFontSize(14);
  doc.text('Payments', 20, 125);
  
  doc.setFontSize(10);
  let yPos = 135;
  
  doc.text('Date', 20, yPos);
  doc.text('Child', 60, yPos);
  doc.text('Paid By', 110, yPos);
  doc.text('Amount', 160, yPos);
  
  yPos += 7;
  doc.line(20, yPos, 190, yPos);
  yPos += 5;
  
  payments.forEach((payment) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const child = children.find(c => c.id === payment.childId);
    const parent = storage.getParents().find(p => p.id === payment.paidByParentId);
    
    doc.text(new Date(payment.createdAt).toLocaleDateString(), 20, yPos);
    doc.text(child?.name || 'Unknown', 60, yPos);
    doc.text(parent?.name || 'Unknown', 110, yPos);
    doc.text(`$${payment.amount.toFixed(2)}`, 160, yPos);
    
    yPos += 7;
  });
  
  doc.save(`collection-${collection.name.replace(/\s+/g, '-')}.pdf`);
};

export const generateChildPDF = (child: Child) => {
  const doc = new jsPDF();
  const parent = storage.getParents().find(p => p.id === child.parentId);
  const classData = child.classId ? storage.getClasses().find(c => c.id === child.classId) : null;
  const collections = storage.getCollections().filter(c => c.classId === child.classId);
  const allPayments = storage.getPayments();
  
  // Title
  doc.setFontSize(18);
  doc.text('Child Payment Report', 20, 20);
  
  // Child Details
  doc.setFontSize(12);
  doc.text(`Child: ${child.name}`, 20, 35);
  doc.text(`Parent: ${parent?.name || 'Unknown'}`, 20, 45);
  doc.text(`Class: ${classData?.name || 'Not enrolled'}`, 20, 55);
  if (child.dateOfBirth) {
    doc.text(`Date of Birth: ${new Date(child.dateOfBirth).toLocaleDateString()}`, 20, 65);
  }
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 75);
  
  // Collections and Payments
  doc.setFontSize(14);
  doc.text('Payment History', 20, 95);
  
  doc.setFontSize(10);
  let yPos = 105;
  
  collections.forEach((collection) => {
    if (yPos > 260) {
      doc.addPage();
      yPos = 20;
    }
    
    const collectionPayments = allPayments.filter(
      p => p.collectionId === collection.id && p.childId === child.id
    );
    const totalPaid = collectionPayments.reduce((sum, p) => sum + p.amount, 0);
    
    doc.setFontSize(11);
    doc.text(`${collection.name}`, 20, yPos);
    doc.text(`$${totalPaid.toFixed(2)} / $${collection.amountPerChild.toFixed(2)}`, 150, yPos);
    yPos += 7;
    
    doc.setFontSize(9);
    collectionPayments.forEach((payment) => {
      const paidBy = storage.getParents().find(p => p.id === payment.paidByParentId);
      doc.text(`  ${new Date(payment.createdAt).toLocaleDateString()} - $${payment.amount.toFixed(2)} (${paidBy?.name})`, 25, yPos);
      yPos += 5;
    });
    
    yPos += 5;
  });
  
  doc.save(`child-${child.name.replace(/\s+/g, '-')}.pdf`);
};

export const generateClassPDF = (classData: Class) => {
  const doc = new jsPDF();
  const children = storage.getChildren().filter(c => c.classId === classData.id && c.approved);
  const collections = storage.getCollections().filter(c => c.classId === classData.id);
  const allPayments = storage.getPayments();
  const treasurer = storage.getParents().find(p => p.id === classData.treasurerId);
  
  // Title
  doc.setFontSize(18);
  doc.text('Class Payment Report', 20, 20);
  
  // Class Details
  doc.setFontSize(12);
  doc.text(`Class: ${classData.name}`, 20, 35);
  doc.text(`Class Code: ${classData.code}`, 20, 45);
  doc.text(`Treasurer: ${treasurer?.name || 'Unknown'}`, 20, 55);
  doc.text(`Students: ${children.length}`, 20, 65);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 75);
  
  // Collections Summary
  doc.setFontSize(14);
  doc.text('Collections Summary', 20, 95);
  
  doc.setFontSize(10);
  let yPos = 105;
  
  collections.forEach((collection) => {
    if (yPos > 260) {
      doc.addPage();
      yPos = 20;
    }
    
    const collectionPayments = allPayments.filter(p => p.collectionId === collection.id);
    const totalCollected = collectionPayments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpected = children.length * collection.amountPerChild;
    
    doc.setFontSize(11);
    doc.text(collection.name, 20, yPos);
    yPos += 7;
    
    doc.setFontSize(9);
    doc.text(`Expected: $${totalExpected.toFixed(2)}`, 25, yPos);
    doc.text(`Collected: $${totalCollected.toFixed(2)}`, 80, yPos);
    doc.text(`Remaining: $${(totalExpected - totalCollected).toFixed(2)}`, 135, yPos);
    yPos += 7;
    
    doc.text(`Status: ${collection.active ? 'Active' : 'Closed'}`, 25, yPos);
    if (collection.dueDate) {
      doc.text(`Due: ${new Date(collection.dueDate).toLocaleDateString()}`, 80, yPos);
    }
    
    yPos += 10;
  });
  
  // Students List
  if (yPos > 200) {
    doc.addPage();
    yPos = 20;
  } else {
    yPos += 10;
  }
  
  doc.setFontSize(14);
  doc.text('Students', 20, yPos);
  yPos += 10;
  
  doc.setFontSize(10);
  children.forEach((child) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
    
    const parent = storage.getParents().find(p => p.id === child.parentId);
    doc.text(`${child.name} - ${parent?.name || 'Unknown'}`, 20, yPos);
    yPos += 6;
  });
  
  doc.save(`class-${classData.name.replace(/\s+/g, '-')}.pdf`);
};
