import {NextResponse,type NextRequest} from 'next/server';
export function middleware(request:NextRequest){const requestHeaders=new Headers(request.headers);requestHeaders.set('x-mbai-locale',request.nextUrl.pathname==='/en'||request.nextUrl.pathname.startsWith('/en/')?'en':'es');return NextResponse.next({request:{headers:requestHeaders}});}
export const config={matcher:['/((?!api|_next|favicon.ico|.*\\..*).*)']};
