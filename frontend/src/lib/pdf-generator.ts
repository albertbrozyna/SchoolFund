import { jsPDF } from 'jspdf';
import type { ClassRoom as Class, Child, Parent,Collection, Payment } from '../api/types';
import {getAllParents, getClasses, getStudentsForClass} from "../api";
import {useState} from "react";

const getClassName = async (classId: string)  =>  {
  const allClasses = await getClasses();
  return allClasses.find((c) => c.id === classId)?.name || 'Class Deleted';
};

const allParent = await getAllParents();

export async function generateCollectionPDF(
    collection: Collection,
    payments: Payment[],
    children: Child[],
) {
  const doc = new jsPDF();

  let y = 20;

  doc.setFontSize(18);
  doc.text('Collection Payment Report', 20, y);
  y += 12;

  doc.setFontSize(12);
  doc.text(`Collection: ${collection.name}`, 20, y); y += 8;
  doc.text(`Class Name: ${await getClassName(collection.classId)}`, 20, y); y += 8;
  doc.text(`Amount per Child: $${collection.amountPerChild}`, 20, y); y += 8;
  doc.text(`Generated: ${new Date().toLocaleString()}`, 20, y); y += 12;

  const totalCollected = payments.reduce((s, p) => {
    if(p.paidByParentId) return s + p.amount
    return s;
  }, 0);
  const totalExpected = children.length * collection.amountPerChild;

  doc.text(`Expected Total: $${totalExpected}`, 20, y); y += 8;
  doc.text(`Collected: $${totalCollected}`, 20, y); y += 8;
  doc.text(`Remaining: $${totalExpected - totalCollected}`, 20, y); y += 12;

  doc.setFontSize(14);
  doc.text('Payments', 20, y); y += 10;

  doc.setFontSize(10);
  doc.text('Date', 20, y);
  doc.text('Parent', 55, y);
  doc.text('Child', 105, y);
  doc.text('Amount', 160, y);
  y += 6;

  payments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach(p => {
    if (y > 270) { doc.addPage(); y = 20; }

    const sign = !p.paidByParentId ? "-" : "+";

    const child = children.find(c => c.id === p.childId);
    const parent = p.paidByParentId ?? p.madeByParentId;
    const parentName = allParent.find((c) => c.id === parent);

    doc.text(new Date(p.createdAt).toLocaleDateString(), 20, y);
    doc.text(parentName.name, 55, y);
    doc.text(child?.name ?? 'general payment', 105, y);
    doc.text(`${sign} $${p.amount}`, 160, y);
    y += 6;
  });

  doc.save(`collection-${collection.name}.pdf`);
}

export async function generateChildPDF (
    child: Child,
    parent: Parent,
    classData: Class | null,
    collections: Collection[],
    payments: Payment[]
) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Child Payment Report', 20, 20);

  doc.setFontSize(12);
  doc.text(`Parent: ${parent.name}`, 20, 35);
  doc.text(`Child: ${child.name}`, 20, 45);
  doc.text(`Class: ${classData?.name || 'None'}`, 20, 55);

  let y = 75;
  collections.forEach(collection => {
    const childPayments = payments.filter(
        p => p.collectionId === collection.id && p.childId === child.id
    );

    const totalPaid = childPayments.reduce((sum, p) => sum + p.amount, 0);

    doc.text(collection.name, 20, y);
    doc.text(`${totalPaid} / ${collection.amountPerChild}`, 150, y);
    y += 7;



    childPayments.forEach(p => {
      const parent = p.paidByParentId ?? p.madeByParentId;
      const parentName = allParent.find((c) => c.id === parent).name;

      doc.text(
          `- ${new Date(p.createdAt).toLocaleDateString()} • $${p.amount} • paid by  ${parentName}`,
          25,
          y
      );
      y += 5;
    });

    y += 5;
  });

  doc.save(`child-${child.name}.pdf`);
};

export async function generateClassPDF(classData: Class) {
  const doc = new jsPDF();
  let y = 20;

  const students: Child[] = await getStudentsForClass(classData.id);

  doc.setFontSize(18);
  doc.text('Class Payment Report', 20, y);
  y += 12;

  doc.setFontSize(12);
  doc.text(`Class: ${classData.name}`, 20, y); y += 8;
  doc.text(`Class Code: ${classData.code}`, 20, y); y += 8;
  doc.text(`Treasurer: ${classData.treasurerId}`, 20, y); y += 8;
  doc.text(`Generated: ${new Date().toLocaleString()}`, 20, y); y += 12;

  // Students header
  doc.setFontSize(14);
  doc.text('Students', 20, y);
  y += 10;

  doc.setFontSize(10);

  students.forEach(st => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    doc.text(`${st.name}`, 20, y);
    y += 6;
  });

  doc.save(`class-${classData.name}.pdf`);
}