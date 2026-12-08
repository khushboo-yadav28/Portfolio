import { POST as handleContact } from '../app/api/contact/route.js';

export async function POST(request) {
  return handleContact(request);
}
