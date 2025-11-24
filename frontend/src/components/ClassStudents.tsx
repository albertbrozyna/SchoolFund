import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Button } from './ui/button';
import { Class, Child, Parent } from '../types';
import { storage } from '../lib/storage';
import { Users, FileText } from 'lucide-react';
import { generateChildPDF } from '../lib/pdf-generator';

interface ClassStudentsProps {
  currentParent: Parent;
}

export function ClassStudents({ currentParent }: ClassStudentsProps) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [students, setStudents] = useState<Child[]>([]);

  useEffect(() => {
    loadData();
  }, [currentParent]);

  useEffect(() => {
    if (selectedClassId) {
      loadStudents();
    }
  }, [selectedClassId]);

  const loadData = () => {
    const allClasses = storage.getClasses().filter(c => !c.isBlocked);
    setClasses(allClasses);
    
    if (allClasses.length > 0 && !selectedClassId) {
      setSelectedClassId(allClasses[0].id);
    }
  };

  const loadStudents = () => {
    const allChildren = storage.getChildren();
    const classStudents = allChildren.filter(
      c => c.classId === selectedClassId && c.approved
    );
    setStudents(classStudents);
  };

  const getParentName = (parentId: string) => {
    const parents = storage.getParents();
    return parents.find(p => p.id === parentId)?.name || 'Unknown';
  };

  const getClassName = (classId: string) => {
    return classes.find(c => c.id === classId)?.name || 'Unknown Class';
  };

  const selectedClass = classes.find(c => c.id === selectedClassId);

  return (
    <div className="space-y-4">
      <div>
        <h2>Class Students</h2>
        <p className="text-muted-foreground">View all students enrolled in each class</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <CardTitle>Select Class</CardTitle>
              <CardDescription>Choose a class to view its students</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((classData) => (
                <SelectItem key={classData.id} value={classData.id}>
                  {classData.name} ({classData.code})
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
            <p className="text-muted-foreground text-center">
              No students enrolled in this class yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <Card key={student.id}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={student.avatar} />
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
                  onClick={() => generateChildPDF(student)}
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
