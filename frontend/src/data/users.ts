import { User, Employee } from '../types';
import usersData from './users.json';
import employeesData from './employees.json';

export const defaultUsers: User[] = usersData as User[];
export const defaultEmployees: Employee[] = employeesData as Employee[];
