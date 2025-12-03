"use server";
import { message } from "antd";
import { cookies } from "next/headers"; // 导入 Next.js Cookie 工具
import { getQuestionVoByIdUsingGet } from "@/api/questionController";
import QuestionCard from "@/components/QuestionCard";
import "./index.css";

/**
 * 题目详情页（Server Component 带 Cookie 转发）
 */
export default async function QuestionPage({ params }) {
    const { questionId } = params;
    // 1. 从 Next.js 服务中获取浏览器传递的所有 Cookie
    const cookieStore = cookies();
    const cookieStr = cookieStore.toString(); // 格式："satoken=xxx; other=xxx"

    // 调试日志：查看 Next.js 是否收到浏览器 Cookie（在 Next 终端查看）
    console.log("[QuestionPage] 浏览器传给 Next.js 的 Cookie：", cookieStr);

    let question = undefined;
    try {
        // 2. 调用后端接口，手动转发 Cookie 到后端
        const res = await getQuestionVoByIdUsingGet(
            { id: questionId }, // 接口参数
            {
                headers: {
                    Cookie: cookieStr, // 核心：让后端收到 satoken Cookie
                    "Content-Type": "application/json",
                },
            }
        );

        question = res.data;
        console.log("[QuestionPage] 后端返回题目数据：", question ? "成功" : "失败");
    } catch (e) {
        // 3. 错误细化处理
        const errorMsg = e.message || "未知错误";
        console.error("[QuestionPage] 获取题目失败：", errorMsg, e);

        // 区分“未登录”和其他错误
        if (errorMsg.includes("未登录") || errorMsg.includes("NOT_LOGIN")) {
            message.error("请先登录后再查看题目～");
        } else {
            message.error(`获取题目详情失败：${errorMsg}`);
        }
    }

    // 4. 页面降级展示
    if (!question) {
        return (
            <div id="questionPage" style={{ padding: "2rem", textAlign: "center" }}>
                <h3>获取题目详情失败</h3>
                <p style={{ color: "#666", marginTop: "1rem" }}>
                    可能原因：未登录 / 登录状态失效 / 题目不存在
                </p>
                <button
                    style={{ marginTop: "1rem", padding: "0.5rem 1rem", cursor: "pointer" }}
                    onClick={() => window.location.reload()}
                >
                    刷新重试
                </button>
            </div>
        );
    }

    return (
        <div id="questionPage">
            <QuestionCard question={question} />
        </div>
    );
}


/*"use server";
import { message } from "antd";
import { getQuestionVoByIdUsingGet } from "@/api/questionController";
import QuestionCard from "@/components/QuestionCard";
import "./index.css";

/!**
 * 题目详情页
 * @constructor
 *!/
export default async function QuestionPage({ params }) {
    const { questionId } = params;

    // 获取题目详情
    let question = undefined;
    try {
        const res = await getQuestionVoByIdUsingGet({
            id: questionId,
        });
        question = res.data;
    } catch (e) {
        message.error("获取题目详情失败，" + e.message);
    }
    // 错误处理
    if (!question) {
        return <div>获取题目详情失败，请刷新重试</div>;
    }

    return (
        <div id="questionPage">
            <QuestionCard question={question} />
        </div>
    );
}*/
