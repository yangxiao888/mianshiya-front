"use server";
import { Flex, Menu, message } from "antd";
import { getQuestionBankVoByIdUsingGet } from "@/api/questionBankController";
import Title from "antd/es/typography/Title";
import { getQuestionVoByIdUsingGet } from "@/api/questionController";
import Sider from "antd/es/layout/Sider";
import { Content } from "antd/es/layout/layout";
import QuestionCard from "@/components/QuestionCard";
import Link from "next/link";
import { cookies } from "next/headers"; // 导入 Cookie 工具
import "./index.css";

/**
 * 题库题目详情页（带 Cookie 转发）
 */
export default async function BankQuestionPage({ params }) {
    const { questionBankId, questionId } = params;
    // 获取浏览器传给 Next.js 的 Cookie（关键步骤）
    const cookieStore = cookies();
    const cookieStr = cookieStore.toString(); // 格式："satoken=xxx; ..."
    console.log("[BankQuestionPage] 转发的 Cookie：", cookieStr); // 调试日志

    // 获取题库详情（如果该接口也需要登录，同样需要转发 Cookie）
    let bank = undefined;
    try {
        const res = await getQuestionBankVoByIdUsingGet(
            {
                id: questionBankId,
                needQueryQuestionList: true,
                pageSize: 200,
            },
            {
                headers: {
                    Cookie: cookieStr, // 转发 Cookie（若接口需要登录）
                },
            }
        );
        bank = res.data;
    } catch (e) {
        console.error("获取题库列表失败，" + e.message);
    }
    if (!bank) {
        return <div>获取题库详情失败，请刷新重试</div>;
    }

    // 获取题目详情（重点：转发 Cookie 解决未登录问题）
    let question = undefined;
    try {
        const res = await getQuestionVoByIdUsingGet(
            {
                id: questionId,
            },
            {
                headers: {
                    Cookie: cookieStr, // 核心：将 Cookie 转发给后端接口
                },
            }
        );
        question = res.data;
    } catch (e) {
        console.error("获取题目详情失败，" + e.message);
        // 细化错误提示
        if (e.message.includes("未登录")) {
            message.error("请先登录后查看题目～");
        }
    }
    if (!question) {
        return <div>获取题目详情失败，请刷新重试</div>;
    }

    // 题目菜单列表
    const questionMenuItemList = (bank.questionPage?.records || []).map((q) => ({
        label: <Link href={`/bank/${questionBankId}/question/${q.id}`}>{q.title}</Link>,
        key: q.id,
    }));

    return (
        <div id="bankQuestionPage">
            <Flex gap={24}>
                <Sider width={240} theme="light" style={{ padding: "24px 0" }}>
                    <Title level={4} style={{ padding: "0 20px" }}>
                        {bank.title}
                    </Title>
                    <Menu items={questionMenuItemList} selectedKeys={[question.id]} />
                </Sider>
                <Content>
                    <QuestionCard question={question} />
                </Content>
            </Flex>
        </div>
    );
}




/*
"use server";
import { Flex, Menu, message } from "antd";
import { getQuestionBankVoByIdUsingGet } from "@/api/questionBankController";
import Title from "antd/es/typography/Title";
import { getQuestionVoByIdUsingGet } from "@/api/questionController";
import Sider from "antd/es/layout/Sider";
import { Content } from "antd/es/layout/layout";
import QuestionCard from "@/components/QuestionCard";
import Link from "next/link";
import "./index.css";

/!**
 * 题库题目详情页
 * @constructor
 *!/
export default async function BankQuestionPage({ params }) {
  const { questionBankId, questionId } = params;

  // 获取题库详情
  let bank = undefined;
  try {
    const res = await getQuestionBankVoByIdUsingGet({
      id: questionBankId,
      needQueryQuestionList: true,
      // 可以自行扩展为分页实现
      pageSize: 200,
    });
    bank = res.data;
  } catch (e) {
    console.error("获取题库列表失败，" + e.message);
  }
  // 错误处理
  if (!bank) {
    return <div>获取题库详情失败，请刷新重试</div>;
  }

  // 获取题目详情
  let question = undefined;
  try {
    const res = await getQuestionVoByIdUsingGet({
      id: questionId,
    });
    question = res.data;
  } catch (e) {
    console.error("获取题目详情失败，" + e.message);
  }
  // 错误处理
  if (!question) {
    return <div>获取题目详情失败，请刷新重试</div>;
  }

  // 题目菜单列表
  const questionMenuItemList = (bank.questionPage?.records || []).map((q) => {
    return {
      label: (
        <Link href={`/bank/${questionBankId}/question/${q.id}`}>{q.title}</Link>
      ),
      key: q.id,
    };
  });

  return (
    <div id="bankQuestionPage">
      <Flex gap={24}>
        <Sider width={240} theme="light" style={{ padding: "24px 0" }}>
          <Title level={4} style={{ padding: "0 20px" }}>
            {bank.title}
          </Title>
          <Menu items={questionMenuItemList} selectedKeys={[question.id]} />
        </Sider>
        <Content>
          <QuestionCard question={question} />
        </Content>
      </Flex>
    </div>
  );
}
*/
