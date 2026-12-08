import { describe, expect, test } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import {
  FeeBreakdownCard,
  ProgramShowcaseGrid,
  ScholarshipEligibilityGrid,
  GuidedFlowStepCard,
  RagKnowledgeCard,
} from '../src/components/chat/GenerativeCards';
import { DocumentListCard } from '../src/components/chat/DocumentListCard';
import { FloatingChatWidget } from '../src/components/chat/FloatingChatWidget';
import { ChatWidgetProvider } from '../src/hooks/ChatWidgetContext';
import HomePage from '../src/pages/HomePage';
import HelpPage from '../src/pages/HelpPage';

describe('Generative UI Chat Widgets', () => {
  test('renders FeeBreakdownCard with itemized totals and waiver', () => {
    const html = renderToStaticMarkup(
      <FeeBreakdownCard
        feeData={{
          found: true,
          program: { name: 'B.Tech Computer Science & AI', degreeLevel: 'UG', duration: '4 Years' },
          breakdown: {
            annualTuitionFee: 145000,
            tuitionDiscount: 72500,
            netTuitionFee: 72500,
            hostelFee: 85000,
            messFee: 42000,
            transportFee: 0,
            otherFeesTotal: 25000,
            annualRecurringTotal: 199500,
            firstYearTotal: 224500,
          },
          appliedScholarship: {
            name: 'Horizon Merit Excellence Scholarship',
            waiverPercent: 50,
          },
        }}
        onSend={() => {}}
      />
    );

    expect(html).toContain('B.Tech Computer Science &amp; AI');
    expect(html).toContain('Fee Structure Breakdown');
    expect(html).toContain('Horizon Merit Excellence Scholarship (50%)');
    expect(html).toContain('₹2,24,500');
  });

  test('renders ProgramShowcaseGrid with seats, tuition and action buttons', () => {
    const html = renderToStaticMarkup(
      <ProgramShowcaseGrid
        programs={[
          {
            slug: 'btech-cse-ai',
            name: 'B.Tech Computer Science & AI',
            degreeLevel: 'UG',
            duration: '4 Years',
            department: 'Computer Science & Engineering',
            annualTuitionFee: 145000,
            seats: 180,
            placementRate: '96%',
            avgPackage: '₹9.4 LPA',
            topRecruiters: ['Microsoft', 'Amazon'],
          },
        ]}
        onSend={() => {}}
      />
    );

    expect(html).toContain('B.Tech Computer Science &amp; AI');
    expect(html).toContain('180 seats');
    expect(html).toContain('Calculate Fee');
    expect(html).toContain('Admission Steps');
  });

  test('renders ScholarshipEligibilityGrid and GuidedFlowStepCard', () => {
    const scholHtml = renderToStaticMarkup(
      <ScholarshipEligibilityGrid
        scholarships={[
          {
            slug: 'merit',
            name: 'Merit Excellence',
            providerType: 'college',
            benefitAmount: '50% Tuition Waiver',
            reasons: ['Meets 85% requirement'],
            deadline: 'June 30, 2026',
          },
        ]}
        onSend={() => {}}
      />
    );
    expect(scholHtml).toContain('Merit Excellence');
    expect(scholHtml).toContain('50% Tuition Waiver');

    const flowHtml = renderToStaticMarkup(
      <GuidedFlowStepCard
        flowResult={{
          ok: true,
          status: 'collecting',
          flow: { slug: 'admission-guide', name: 'Guided Admission Assistant' },
          currentStepNumber: 1,
          totalSteps: 5,
          collectedData: {},
          nextStep: {
            label: 'Degree Level',
            options: ['UG', 'PG'],
          },
        }}
        onSend={() => {}}
      />
    );
    expect(flowHtml).toContain('Step 1 of 5');
    expect(flowHtml).toContain('UG');
    expect(flowHtml).toContain('PG');
  });

  test('renders RagKnowledgeCard and DocumentListCard', () => {
    const ragHtml = renderToStaticMarkup(
      <RagKnowledgeCard
        results={[
          { title: 'Admissions Policy 2026-27', category: 'admissions', content: 'Opens Jan 15' },
        ]}
      />
    );
    expect(ragHtml).toContain('Verified Sources:');
    expect(ragHtml).toContain('Admissions Policy 2026-27');

    const docHtml = renderToStaticMarkup(
      <DocumentListCard
        schemeName="B.Tech Admissions"
        documents={['Class 10 Marksheet', 'Class 12 Marksheet']}
      />
    );
    expect(docHtml).toContain('0/2 Ready');
    expect(docHtml).toContain('Class 10 Marksheet');
  });
});

describe('Citizen Landing Page & Floating Chatbot Launcher', () => {
  test('renders HomePage with hero, programs, fee calculator, and scholarships', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <ChatWidgetProvider>
          <HomePage />
        </ChatWidgetProvider>
      </MemoryRouter>
    );

    expect(html).toContain('/assets/corosol/home-slider-zarthi.jpg');
    expect(html).toContain('Industry-Integrated Engineering &amp; Cloud Labs');
    expect(html).toContain('Why Choose HITM');
    expect(html).toContain('Interactive College Fee Calculator');
    expect(html).toContain('Scholarships Guide');
    expect(html).toContain('Open Chat');
  });

  test('renders HelpPage with quick chat trigger and AI channels', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/help']}>
        <ChatWidgetProvider>
          <HelpPage />
        </ChatWidgetProvider>
      </MemoryRouter>
    );

    expect(html).toContain('Help &amp; Admissions Desk');
    expect(html).toContain('Open Quick Chat Popup');
  });

  test('renders FloatingChatWidget launcher on landing page and hides on /chat', () => {
    const homeWidget = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <ChatWidgetProvider>
          <FloatingChatWidget />
        </ChatWidgetProvider>
      </MemoryRouter>
    );
    expect(homeWidget).toContain('Open Admissions Chat');
    expect(homeWidget).toContain('Admissions Chat');

    const chatRouteWidget = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/chat']}>
        <ChatWidgetProvider>
          <FloatingChatWidget />
        </ChatWidgetProvider>
      </MemoryRouter>
    );
    expect(chatRouteWidget).toBe('');
  });
});
