import React from 'react';
import { Typography } from '@/components/ui-elements';
import { componentRegistry } from '../cards';
import type { ComponentConfig, ComponentName } from '../cards';

export const JsonRenderer: React.FC<{ config: ComponentConfig[] }> = ({ config }) => {
  function isKnownComponentName(name: string): name is ComponentName {
    return name in (componentRegistry as Record<string, unknown>);
  }

  return (
    <div className="flex flex-col gap-4">
      {config.map((item, index) => {
        const componentName = (item as { component: string }).component;
        if (!isKnownComponentName(componentName)) {
          return (
            <div key={index} className="p-4 bg-red-50 border border-red-200 rounded-lg my-2">
              <Typography variant="p3" weight="medium" className="text-red-600">
                Unknown component: {componentName}
              </Typography>
            </div>
          );
        }

        switch (item.component) {
          case 'AlertCard':
            return <componentRegistry.AlertCard key={index} {...item.props} />;
          case 'StudentProfileCard':
            return <componentRegistry.StudentProfileCard key={index} {...item.props} />;
          case 'KeyInsightsCard':
            return <componentRegistry.KeyInsightsCard key={index} {...item.props} />;
          case 'ResourceCard':
            return <componentRegistry.ResourceCard key={index} {...item.props} />;
          case 'EmailPreviewCard':
            return <componentRegistry.EmailPreviewCard key={index} {...item.props} />;
          case 'StudentAlertsCard':
            return <componentRegistry.StudentAlertsCard key={index} {...item.props} />;
          case 'DeadlineCard':
            return <componentRegistry.DeadlineCard key={index} {...item.props} />;
          case 'NotesAccordianCard':
            return <componentRegistry.NotesAccordianCard key={index} {...item.props} />;
          case 'TableGridCard':
          case 'BriefingAgentGridCard':
            return <componentRegistry.TableGridCard key={index} {...item.props} />;
          case 'StudentCriticalAlertCard':
            return <componentRegistry.StudentCriticalAlertCard key={index} {...item.props} />;
          case 'GoogleCalendarCard':
            return <componentRegistry.GoogleCalendarCard key={index} {...item.props} />;
          case 'MeetingCard':
            return <componentRegistry.MeetingCard key={index} {...item.props} />;
          case 'NoteCard':
            return <componentRegistry.NoteCard key={index} {...item.props} />;
          case 'StudentAlertsRundownCard':
            return <componentRegistry.StudentAlertsRundownCard key={index} {...item.props} />;
          case 'StudentAlertCard':
            return <componentRegistry.StudentAlertCard key={index} {...item.props} />;
          case 'InterventionHistoryCard':
            return <componentRegistry.InterventionHistoryCard key={index} {...item.props} />;
          case 'AppointmentSchedulerCard':
            return <componentRegistry.AppointmentSchedulerCard key={index} {...item.props} />;
          case 'ReferralCard':
            return <componentRegistry.ReferralCard key={index} {...item.props} />;
          case 'CaseloadSummaryCard':
            return <componentRegistry.CaseloadSummaryCard key={index} {...item.props} />;
          case 'CohortsAnalyticsCard':
            return <componentRegistry.CohortsAnalyticsCard key={index} {...item.props} />;
          case 'MarkedDownText':
            return <componentRegistry.MarkedDownText key={index} {...item.props} />;
          case 'MetricSummaryCard':
            return <componentRegistry.MetricSummaryCard key={index} {...item.props} />;
          case 'TaskCard':
            return <componentRegistry.TaskCard key={index} {...item.props} />;
          case 'ScribeCanvasCard':
            return <componentRegistry.ScribeCanvasCard key={index} {...item.props} />;
          case 'ProgressCard':
            return <componentRegistry.ProgressCard key={index} {...item.props} />;
          case 'SummaryCard':
            return <componentRegistry.SummaryCard key={index} {...item.props} />;
          case 'TimelineCard':
            return <componentRegistry.TimelineCard key={index} {...item.props} />;
          case 'ImpactCard':
            return <componentRegistry.ImpactCard key={index} {...item.props} />;
          case 'TranslationCard':
            return <componentRegistry.TranslationCard key={index} {...item.props} />;
          case 'ReasoningCard':
            return <componentRegistry.ReasoningCard key={index} {...item.props} />;
          case 'ComparisonCard':
            return <componentRegistry.ComparisonCard key={index} {...item.props} />;
          case 'PlanCard':
            return <componentRegistry.PlanCard key={index} {...item.props} />;
          default:
            return (
              <div key={index} className="p-4 bg-red-50 border border-red-200 rounded-lg my-2">
                <Typography variant="p3" weight="medium" className="text-red-600">
                  Unknown component: {componentName}
                </Typography>
              </div>
            );
        }
      })}
    </div>
  );
};
