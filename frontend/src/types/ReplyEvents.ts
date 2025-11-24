import type { Reply } from "./Reply";

export interface NewReplyEvent {
  threadId: number;
  reply: Reply;
}

export interface ReplyDeletedEvent {
  threadId: number;
  replyId: number;
}
