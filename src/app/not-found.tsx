import Link from "next/link";

export default function NotFound() {
  return (
    <article>
      <p className="kicker">未找到</p>
      <h1>没有这一条</h1>
      <p className="deck">目录里没有对应的物种。回到首页再检索一次。</p>
      <p>
        <Link className="text-link" href="/">
          返回目录
        </Link>
      </p>
    </article>
  );
}
