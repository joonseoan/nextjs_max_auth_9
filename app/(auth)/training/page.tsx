// route group!
// Now this will not add a new segment to the URL path,
// but will group all these pages together.
// For instance, it allows us to set up a layout that will apply to all the pages
// that are in this route group!


import { getTrainings } from '@/lib/training';
import { TrainingDataProps } from '../../../lib/db';
import { verifyAuth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { io } from 'next/cache';
import { Suspense } from 'react';


async function AuthGate() {
// io()는 한마디로 Next.js에게 "잠깐, 다음 코드는 빌드 시에 미리 실행하면 안 되고,
// 사용자가 실제로 접속할 때까지 기다려야 해" 라고 알려주는 신호입니다.

// 🛑 왜 필요한가요?
// Next.js가 페이지를 "미리 생성"할 때(즉, 정적 셸/static shell), 
// new Date()나 Date.now() 같은 값은 모든 방문자에게 똑같이 표시됩니다 (because it runs build time without `io`). 
// 왜냐하면 이 값들은 빌드 시 한 번만 계산되기 때문입니다. But when signup / login should not work in build time.

// 당신이 겪은 오류의 원인은 verifyAuth 내부의 Lucia가 세션 만료 여부를 판단하기 위해 
// Date.now()를 사용하는데, Next.js가 미리 생성 단계에서 이 "현재 시간"을 읽는 것을 허용하지 않기 때문입니다.
// ✅ io()의 역할

// await io()를 호출하면, 미리 생성 중에는 Next.js가 이 지점에서 "멈추고",
// io() 뒤의 코드를 정적 결과물에 넣지 않습니다. 실제 사용자 요청이 들어올 때만 뒤의 코드가 실행됩니다.

// 따라서 Date.now()가 안전하게 실행될 수 있습니다.
// ⚠️ 핵심 전제 조건: <Suspense>로 감싸야 함

// await io()만 단독으로 작성하면 작동하지 않습니다(당신이 이전에 겪은 오류가 바로 이것입니다).
// 반드시 <Suspense> 경계 안에 넣어야 합니다.

  await io();
  const result = await verifyAuth();

  if (!result.user) {
    redirect('/');
  }

  const trainingSessions = getTrainings() as TrainingDataProps[];

  return <main>
    <h1>Find your favorite activity</h1>
    <ul id="training-sessions">
      {trainingSessions.map((training) => (
        <li key={training.id}>
          <img src={`/trainings/${training.image}`} alt={training.title} />
          <div>
            <h2>{training.title}</h2>
            <p>{training.description}</p>
          </div>
        </li>
      ))}
    </ul>
  </main>;
}

export default async function TrainingPage() {
  // const result = await verifyAuth();

  // if (!result.user) {
  //   redirect('/');
  // }

  // const trainingSessions = getTrainings() as TrainingDataProps[];

  return (
    <Suspense>
      <AuthGate />
    </Suspense>
  );
}
