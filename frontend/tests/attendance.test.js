import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {getClassAttendance,saveClassAttendance} from '../src/services/attendanceService.js';
import {todayInVietnam,latestSchoolDay,validateAttendanceDate,attendanceMap,remainingAttendanceDrafts} from '../src/utils/attendanceUtils.js';
import {groupAssignmentsByClass} from '../src/utils/assignmentUtils.js';
const originalFetch=globalThis.fetch;
afterEach(()=>{globalThis.fetch=originalFetch;});

test('attendance GET uses date and abort signal, PUT sends only the date and student statuses',async()=>{
  const calls=[];globalThis.fetch=async(url,options)=>{calls.push({url,options});return Response.json({success:true,data:{date:'2026-12-11',updatedCount:1,items:[]}});};
  const controller=new AbortController();await getClassAttendance('1','2026-12-11',{signal:controller.signal});
  const body={date:'2026-12-11',items:[{studentId:'15',status:'LATE'}]};await saveClassAttendance('1',body);
  assert.equal(calls[0].url,'/api/classes/1/attendance?date=2026-12-11');assert.equal(calls[0].options.signal,controller.signal);
  assert.equal(calls[1].options.method,'PUT');assert.equal(calls[1].options.credentials,'include');assert.deepEqual(JSON.parse(calls[1].options.body),body);
});
test('attendance dates obey Vietnam today, weekdays and real calendar dates',()=>{
  assert.equal(todayInVietnam(new Date('2026-12-12T18:00:00Z')),'2026-12-13');
  assert.equal(latestSchoolDay('2026-12-13'),'2026-12-11');assert.equal(latestSchoolDay('2026-12-14'),'2026-12-14');
  for(const value of ['2026-12-12','2026-12-13','2026-12-14','2026-02-30','2026-2-1',''])assert.notEqual(validateAttendanceDate(value,'2026-12-13'),'');
  assert.equal(validateAttendanceDate('2026-12-11','2026-12-13'),'');
});
test('unknown statuses never become present; reconciliation removes only server-confirmed drafts',()=>{
  const latest=attendanceMap([{studentId:'1',status:'PRESENT'},{studentId:'2',status:null},{studentId:'3',status:'ALL'}]);
  assert.deepEqual(latest,{'1':'PRESENT'});assert.deepEqual(remainingAttendanceDrafts({'1':'PRESENT','2':'LATE'},latest),{'2':'LATE'});
});
test('shared assignment grouping deduplicates classes and preserves homeroom-only permission',()=>{
  const classes=groupAssignmentsByClass([{classId:'1',className:'A',subjectId:'3',subjectName:'Toán',isHomeroom:false},{classId:'1',className:'A',subjectId:'3',subjectName:'Toán',isHomeroom:true},{classId:'2',className:'B',subjectId:null,subjectName:null,isHomeroom:true}]);
  assert.equal(classes.length,2);assert.equal(classes[0].subjects.length,1);assert.equal(classes[0].isHomeroom,true);assert.equal(classes[1].subjects.length,0);
});
