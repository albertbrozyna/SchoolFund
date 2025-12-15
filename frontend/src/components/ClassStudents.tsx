import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { ClassRoom as Class, Child, Parent, Collection, Payment } from '../api/types';
import {
  getClasses,
  getStudentsForClass,
  getCollectionsByClassIds,
  getPaymentsForCollection,
  getAllParents
} from '../api';
import { Users, FileText } from 'lucide-react';
import { generateChildPDF } from '../lib/pdf-generator';
import {resolveAvatarUrl} from "../api/image";

interface ClassStudentsProps {
  currentParent: Parent;
}

export function ClassStudents({ currentParent }: ClassStudentsProps) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [students, setStudents] = useState<Child[]>([]);
  const [parents, setParents] = useState<Record<string, Parent>>({});

  useEffect(() => {
    loadClasses();
  }, [currentParent]);

  useEffect(() => {
    if (selectedClassId) loadStudents();
  }, [selectedClassId]);

  const loadClasses = async () => {
    const classList = await getClasses({ onlyActive: true });
    setClasses(classList);

    if (classList.length > 0 && !selectedClassId) {
      setSelectedClassId(classList[0].id);
    }
  };

  const loadStudents = async () => {
    const list = await getStudentsForClass(selectedClassId);
    const approved = list.filter((c) => c.approved);

    setStudents(approved);

    const allParents = await getAllParents();
    const parentMap: Record<string, Parent> = {};

    for (const p of allParents) parentMap[p.id] = p;

    setParents(parentMap);
  };

  const getParentName = (parentId: string) => {
    return parents[parentId]?.name ?? 'Unknown';
  };

  const getSelectedClass = () => classes.find((c) => c.id === selectedClassId);

  const generateFullChildPDF = async (child: Child) => {
    const classData = getSelectedClass();
    if (!classData) return;

    const collections = await getCollectionsByClassIds([classData.id]);

    const payments: Payment[] = [];
    for (const col of collections) {
      const colPayments = await getPaymentsForCollection(col.id);
      payments.push(...colPayments.filter((p) => p.childId === child.id));
    }

    const parent = parents[child.parentId];

    await generateChildPDF(
        child,
        parent!,
        classData,
        collections as Collection[],
        payments
    );
  };

  const selectedClass = getSelectedClass();

  return (
      <div className="space-y-4">
        <div>
          <h2>Class Students</h2>
          <p className="text-muted-foreground">View all students enrolled in each class</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Select Class</CardTitle>
            <CardDescription>Choose a class to view its students</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name} ({cls.code})
                    </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedClass && (
                <div className="bg-muted p-4 rounded-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Class Code</p>
                      <p className="font-medium">{selectedClass.code}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Students</p>
                      <p className="font-medium">{students.length}</p>
                    </div>
                  </div>
                </div>
            )}
          </CardContent>
        </Card>

        {students.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No students in this class yet.</p>
              </CardContent>
            </Card>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {students.map((student) => (
                  <Card key={student.id}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={resolveAvatarUrl(student.avatar)} />
                          <AvatarFallback>{student.name[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <CardTitle className="text-lg">{student.name}</CardTitle>
                          <CardDescription>
                            Parent: {getParentName(student.parentId)}
                          </CardDescription>
                          {student.dateOfBirth && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Born: {new Date(student.dateOfBirth).toLocaleDateString()}
                              </p>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => generateFullChildPDF(student)}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Generate Report
                      </Button>
                    </CardContent>
                  </Card>
              ))}
            </div>
        )}
      </div>
  );
}
