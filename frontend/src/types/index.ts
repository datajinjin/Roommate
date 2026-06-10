export interface User {
  id: string; email: string; name: string; age?: number | null;
  gender?: 'MALE'|'FEMALE'|'ANY'|null; bio?: string|null; job?: string|null;
  profileImage?: string|null; location?: string|null; mbti?: string|null;
  sleepTime?: string|null; smoking?: boolean; drinking?: string|null;
  petAllowed?: boolean; cleanLevel?: number|null; instagramUrl?: string|null;
  createdAt: string;
}

export type RoomType = 'ONEROOM'|'TWOROOM'|'OFFICETEL'|'APARTMENT'|'SHARE';
export type PostStatus = 'OPEN'|'CLOSED';
export type Gender = 'MALE'|'FEMALE'|'ANY';
export type AppStatus = 'PENDING'|'APPROVED'|'REJECTED';

export interface Tag { id: string; name: string; color: string; }
export interface Post {
  id: string; title: string; description: string; location: string; district: string;
  roomType: RoomType; rent: number; deposit: number; moveInDate?: string|null;
  preferGender: Gender; status: PostStatus; createdAt: string; updatedAt: string;
  author: { id:string; name:string; profileImage?:string|null; age?:number|null; gender?:Gender|null; mbti?:string|null; };
  tags: Tag[]; _count?: { applications: number };
}
export interface Application {
  id: string; postId: string; applicantId: string; message?: string|null;
  status: AppStatus; createdAt: string;
  applicant?: Partial<User>;
  post?: Partial<Post>;
}

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  ONEROOM:'원룸', TWOROOM:'투룸', OFFICETEL:'오피스텔', APARTMENT:'아파트', SHARE:'셰어하우스'
};
export const GENDER_LABELS: Record<Gender, string> = { MALE:'남성', FEMALE:'여성', ANY:'무관' };
