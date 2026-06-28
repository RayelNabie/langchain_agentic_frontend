import { NextRequest } from 'next/server';
import { proxy } from '../proxy';

export const POST = (req: NextRequest) => proxy('http://localhost:3000/documents', req);
