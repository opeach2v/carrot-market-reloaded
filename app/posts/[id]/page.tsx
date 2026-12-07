import db from "@/lib/db";
import getSession from "@/lib/session";
import { formatToTimeAgo } from "@/lib/utils";
import { EyeIcon, UserIcon } from "@heroicons/react/24/solid";
import { unstable_cache as nextCache } from "next/cache";
import Image from "next/image";
import { notFound } from "next/navigation";
import LikeButton from "@/components/like-button";
import CommentInput from "@/components/comment-input";

async function getPost(id: number) {
  try {
    const post = await db.post.update({
      where: {
        id,
      },
      data: {
        views: {
          increment: 1,
        },
      },
      include: {
        user: {
          select: {
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            comments: true,
          },
        },
      },
    });
    return post;
  } catch {
    return null;
  }
}

const getCachedPost = nextCache(getPost, ["post-detail"], {
  tags: ["post-detail"],
  revalidate: 60,
});

async function getComments(postId: number) {
  try {
    const comments = await db.comment.findMany({
      orderBy: [{ created_at: "asc" }, { id: "asc" }],
      where: {
        postId,
      },
      include: {
        user: {
          select: {
            username: true,
            avatar: true,
          },
        },
      },
    });
    return comments;
  } catch {
    return null;
  }
}

function getCachedComments(postId: number) {
  return nextCache(getComments, ["comment-set"], {
    tags: [`post-comment-${postId}`],
    revalidate: 60,
  })(postId);
}

// 캐시 안에서는 쿠키를 읽지 않고, 페이지에서 읽은 사용자 ID를 전달받습니다.
async function getLikeStatus(postId: number, userId: number) {
  const isLiked = await db.like.findUnique({
    where: {
      id: {
        postId,
        userId,
      },
    },
  });
  const likeCount = await db.like.count({
    where: {
      postId,
    },
  });
  return {
    likeCount,
    isLiked: Boolean(isLiked),
  };
}

function getCachedLikeStatus(postId: number, userId: number) {
  const cachedOperation = nextCache(getLikeStatus, ["product-like-status"], {
    tags: [`like-status-${postId}`],
  });
  return cachedOperation(postId, userId);
}

export default async function PostDetail({
  params,
}: {
  params: { id: string };
}) {
  const id = Number(params.id);
  if (isNaN(id)) {
    return notFound();
  }
  const post = await getCachedPost(id);
  if (!post) {
    return notFound();
  }
  const session = await getSession();
  const { likeCount, isLiked } = await getCachedLikeStatus(id, session.id!);

  const comments = await getCachedComments(id);
  const currentUser = session.id
    ? await db.user.findUnique({
        where: { id: session.id },
        select: { username: true, avatar: true },
      })
    : null;

  return (
    <div className="p-5 pb-[calc(7rem+env(safe-area-inset-bottom))] text-white">
      <div className="flex items-center gap-2 mb-3">
        {post.user.avatar ? (
          <Image
            width={40}
            height={40}
            className="size-10 rounded-full object-cover"
            src={post.user.avatar}
            alt={post.user.username}
          />
        ) : (
          <UserIcon
            className="size-10 shrink-0 rounded-full bg-neutral-700 p-2 text-neutral-300"
            aria-label={`${post.user.username} 프로필`}
          />
        )}
        <div>
          <span className="text-md font-semibold">{post.user.username}</span>
          <div className="flex gap-6 text-sm">
            <span>{formatToTimeAgo(post.created_at.toString())}</span>
            <div className="flex items-center gap-2 text-neutral-400">
              <EyeIcon className="size-4" />
              <span>{post.views}</span>
            </div>
          </div>
        </div>
      </div>
      <h2 className="text-xl font-semibold">{post.title}</h2>
      <p className="text-md mb-5">{post.description}</p>
      <div className="flex flex-col gap-5 items-start">
        <LikeButton isLiked={isLiked} likeCount={likeCount} postId={id} />
      </div>
      <div className="my-5 border-b border-neutral-500" />
      {currentUser ? (
        <CommentInput
          postId={id}
          currentUser={currentUser}
          comments={(comments ?? []).map((comment) => ({
            id: comment.id,
            payload: comment.payload,
            created_at: new Date(comment.created_at).toISOString(),
            user: comment.user,
          }))}
        />
      ) : null}
    </div>
  );
}
