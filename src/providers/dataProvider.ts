import {
  UntypedHaDataProvider,
  notImplemented,
} from "@/providers/HaDataProviderType";
import announcementProvider from "@/providers/announcementProvider";
import commentProvider from "@/providers/commentProvider";
import complaintAttachmentProvider from "@/providers/complaintAttachmentProvider";
import complaintProvider from "@/providers/complaintProvider";
import complaintRoutingProvider from "@/providers/complaintRoutingProvider";
import complaintStatusHistoryProvider from "@/providers/complaintStatusHistoryProvider";
import corProvider from "@/providers/corProvider";
import corStudentProvider from "@/providers/corStudentProvider";
import {courseAssignmentsByTeacherProvider} from "@/providers/courseAssignementbyTeacher";
import CourseAssignmentsProvider from "@/providers/courseAssignmentsProvider";
import courseProvider from "@/providers/courseProvider";
import creditPaymentProvider from "@/providers/creditPaymentProvider";
import docsProvider from "@/providers/docsProvider";
import documensoFileUrlProvider from "@/providers/documensoFileUrlProvider";
import documensoSigningTokenProvider from "@/providers/documensoSigningTokenProvider";
import documensoTemplatesProvider from "@/providers/documensoTemplatesProvider";
import eventParticipantProvider from "@/providers/eventParticipantProvider";
import eventProvider from "@/providers/eventProvider";
import examGradeProvider from "@/providers/examGradeProvider";
import examsProvider from "@/providers/examProvider";
import exportEventParticipantProvider from "@/providers/exportEventParticipantProvider";
import exportGroupProvider from "@/providers/exportGroupProvider";
import exportPromotionProvider from "@/providers/exportPromotionProvider";
import exportStudentProvider from "@/providers/exportStudentProvider";
import exportStudentsResultOverviewsProvider from "@/providers/exportStudentsResultOverviewsProvider";
import exportTeacherProvider from "@/providers/exportTeacherProvider";
import exportYearlyResultsRankingProvider from "@/providers/exportYearlyResultsRankingProvider";
import feeProvider from "@/providers/feeProvider";
import feesExportProvider from "@/providers/feesExportProvider";
import feesTemplatesProvider from "@/providers/feesTemplatesProvider";
import gradeProvider from "@/providers/gradeProvider";
import gradesDetailsProvider from "@/providers/gradesDetailsProvider";
import groupFlowProvider from "@/providers/groupFlowProvider";
import groupProvider from "@/providers/groupProvider";
import groupStudentProvider from "@/providers/groupStudentProvider";
import heiDocsProvider from "@/providers/heiDocsProvider";
import lettersStatsProvider from "@/providers/letterStatsProvider";
import lettersProvider from "@/providers/lettersProvider";
import managerProvider from "@/providers/managerProvider";
import missingListProvider from "@/providers/missingListProvider";
import monitorDocumensoDocumentsProvider from "@/providers/monitorDocumensoDocumentsProvider";
import monitorProvider from "@/providers/monitorProvider";
import monitorStudentProvider from "@/providers/monitorStudentProvider";
import mpbsVerifyProvider from "@/providers/mpbsVerifyProvider";
import paymentProvider from "@/providers/paymentProvider";
import profilePicProvider from "@/providers/profilePicProvider";
import profileProvider from "@/providers/profileProvider";
import promotionDocumensoDocumentsProvider from "@/providers/promotionDocumensoDocumentsProvider";
import promotionGroupsProvider from "@/providers/promotionGroupsProvider";
import promotionProvider from "@/providers/promotionProvider";
import receiptProvider from "@/providers/receiptProvider";
import resultSummaryProvider from "@/providers/resultSummaryProvider";
import staffExportProvider from "@/providers/staffExportProvider";
import staffProvider from "@/providers/staffProvider";
import statsProvider from "@/providers/statsProvider";
import studentComplaintProvider from "@/providers/studentComplaintProvider";
import studentGroupFlowProvider from "@/providers/studentGroupFlowProvider";
import studentImportProvider from "@/providers/studentImportProvider";
import StudentParticipationProvider from "@/providers/studentParticipationProvider";
import studentProvider from "@/providers/studentProvider";
import teacherProvider from "@/providers/teacherProvider";
import templatePromotionsProvider from "@/providers/templatePromotionsProvider";
import usersLettersProvider from "@/providers/usersLettersProvider";
import {EnableStatus} from "@haapi-3d601c85/typescript-client";
import {
  CreateParams,
  CreateResult,
  DeleteParams,
  DeleteResult,
  GetListParams,
  GetListResult,
  GetOneParams,
  GetOneResult,
  Identifier,
  RaRecord,
  UpdateParams,
  UpdateResult,
} from "react-admin";
import gradeImportProvider from "./gradeImportProvider";
import retakeExamCourseParticipantsExportProvider from "./retakeExamCourseParticipantsExportProvider";
import retakeExamCoursesProvider from "./retakeExamCoursesProvider";
import retakeExamParticipantProvider from "./retakeExamParticipantProvider";
import retakeExamProvider from "./retakeExamProvider";
import retakeExamSessionParticipantsExportProvider from "./retakeExamSessionParticipantsExportProvider";
import retakeExamSessionProvider from "./retakeExamSessionProvider";
import searchProvider from "./searchProvider";
import smsCampaignLogsProvider from "./smsCampaignLogsProvider";
import smsCampaignsProvider from "./smsCampaignsProvider";
import smsContactGroupsProvider from "./smsContactGroupsProvider";
import smsContactsProvider from "./smsContactsProvider";
import studentCreditProvider from "./studentCreditProvider";
import studentRetakeExamsProvider from "./studentRetakeExamsProvider";
import studentsResultOverviewProvider from "./studentsResultOverviewsProvider";
import unlikedStudentProvider from "./unlinkedStudentProvider";

export const MAX_ITEM_PER_PAGE = 500;

const providerMap = {
  "profile": profileProvider,
  "announcements": announcementProvider,
  "students": studentProvider,
  "students-export": exportStudentProvider,
  "fees": feeProvider,
  "payments": paymentProvider,
  "credit-payments": creditPaymentProvider,
  "teachers": teacherProvider,
  "export-teachers": exportTeacherProvider,
  "docs": docsProvider,
  "groups": groupProvider,
  "group-flow": groupFlowProvider,
  "group-students": groupStudentProvider,
  "profile-picture": profilePicProvider,
  "fees-templates": feesTemplatesProvider,
  "comments": commentProvider,
  "promotions": promotionProvider,
  "promotions-groups": promotionGroupsProvider,
  "course": courseProvider,
  "stats": statsProvider,
  "hei-docs": heiDocsProvider,
  "users-letters": usersLettersProvider,
  "letters": lettersProvider,
  "letters-stats": lettersStatsProvider,
  "receipts": receiptProvider,
  "courses-assignements": courseAssignmentsByTeacherProvider,
  "course-assignments": CourseAssignmentsProvider,
  "events": eventProvider,
  "missing-event": missingListProvider,
  "events-participants-export": exportEventParticipantProvider,
  "event-participants": eventParticipantProvider,
  "monitors": monitorProvider,
  "monitor-students": monitorStudentProvider,
  "promotions-export": exportPromotionProvider,
  "promotions-yearly-results-export": exportYearlyResultsRankingProvider,
  "group-export": exportGroupProvider,
  "fees-export": feesExportProvider,
  "exams": examsProvider,
  "staffmembers": staffProvider,
  "managers": managerProvider,
  "staffs-export": staffExportProvider,
  "mpbs-verify": mpbsVerifyProvider,
  "exam-grades": examGradeProvider,
  "retakeExams": retakeExamProvider,
  "retakeExams-sessions": retakeExamSessionProvider,
  "retakeExams-participants": retakeExamParticipantProvider,
  "retakeExams-courses": retakeExamCoursesProvider,
  "retakeExams-session-participants-export":
    retakeExamSessionParticipantsExportProvider,
  "retakeExams-course-participants-export":
    retakeExamCourseParticipantsExportProvider,
  "grades": gradeProvider,
  "grades-details": gradesDetailsProvider,
  "summary": resultSummaryProvider,
  "student-participation": StudentParticipationProvider,
  "cor": corProvider,
  "student-cor": corStudentProvider,
  "complaints": complaintProvider,
  "student-complaints": studentComplaintProvider,
  "complaint-status-history": complaintStatusHistoryProvider,
  "complaint-attachments": complaintAttachmentProvider,
  "complaint-routings": complaintRoutingProvider,
  "unlinked-students": unlikedStudentProvider,
  "import-students": studentImportProvider,
  "import-grades": gradeImportProvider,
  "searchs": searchProvider,
  "student-retake-exams": studentRetakeExamsProvider,
  "students-result-overviews": studentsResultOverviewProvider,
  "students-result-overviews-export": exportStudentsResultOverviewsProvider,
  "credits": studentCreditProvider,
  "student-group-flows": studentGroupFlowProvider,
  "documenso-templates": documensoTemplatesProvider,
  "template-promotions": templatePromotionsProvider,
  "promotions-documenso-documents": promotionDocumensoDocumentsProvider,
  "monitors-documenso-documents": monitorDocumensoDocumentsProvider,
  "documenso-file-urls": documensoFileUrlProvider,
  "documenso-signing-tokens": documensoSigningTokenProvider,
  "sms-campaigns": smsCampaignsProvider,
  "sms-campaign-logs": smsCampaignLogsProvider,
  "sms-contact-groups": smsContactGroupsProvider,
  "sms-contacts": smsContactsProvider,
} as const;

type ResourceType = keyof typeof providerMap;

type ProviderListArgs = Parameters<UntypedHaDataProvider["getList"]>;

// `sort` n'est pas transmis aux providers : les appelants peuvent l'omettre
type ListParams = Omit<GetListParams, "sort"> &
  Partial<Pick<GetListParams, "sort">>;

// Les ids de l'API sont des chaînes, react-admin les type en Identifier.
type ApiRecord = RaRecord<string>;

const toProviderId = (id: Identifier) => id as string;

const isResourceType = (resource: string): resource is ResourceType =>
  Object.prototype.hasOwnProperty.call(providerMap, resource);

const getProvider = (resourceType: string): UntypedHaDataProvider => {
  const provider = isResourceType(resourceType)
    ? providerMap[resourceType]
    : undefined;
  if (!provider) {
    throw new Error("Unexpected resourceType: " + resourceType);
  }
  return provider;
};

const getHasNextPageInfo = async (
  resource: string,
  page: number,
  perPage: number,
  filter: ProviderListArgs[2],
  meta: ProviderListArgs[3]
) => {
  const response = await getProvider(resource).getList(
    page + 1,
    perPage,
    filter,
    meta
  );
  if (!response || !response.data) {
    throw new Error(
      `Provider for resource ${resource} did not return a valid response with a data property.`
    );
  }
  return response.data.length > 0;
};
const dataProvider = {
  async getList<RecordType extends RaRecord = ApiRecord>(
    resourceType: string,
    params: ListParams
  ): Promise<GetListResult<RecordType>> {
    const {pagination, meta, filter} = params;
    const page = pagination.page === 0 ? 1 : pagination.page;
    let perPage = pagination.perPage;
    if (perPage > MAX_ITEM_PER_PAGE) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          `Page size is too big, truncating to MAX_ITEM_PER_PAGE=${MAX_ITEM_PER_PAGE}: resourceType=${resourceType}, requested pageSize=${perPage}`
        );
      }
      perPage = MAX_ITEM_PER_PAGE;
    }
    const {data} = await getProvider(resourceType).getList(
      page,
      perPage,
      filter,
      meta
    );
    if (!data) {
      throw new Error(
        `Provider for resourceType ${resourceType} did not return a valid data property.`
      );
    }
    const isPageFull = data.length >= perPage;
    const hasNextPage =
      isPageFull &&
      (await getHasNextPageInfo(resourceType, page, perPage, filter, meta));
    return {
      data: data as RecordType[],
      pageInfo: {
        hasNextPage,
        hasPreviousPage: page > 1,
      },
    };
  },
  async getOne<RecordType extends RaRecord = ApiRecord>(
    resourceType: string,
    params: GetOneParams<RecordType>
  ): Promise<GetOneResult<RecordType>> {
    const result = await getProvider(resourceType).getOne(
      toProviderId(params.id),
      params.meta
    );
    return {data: result as RecordType};
  },
  async update<RecordType extends RaRecord = ApiRecord>(
    resourceType: string,
    params: Pick<UpdateParams<RecordType>, "data" | "meta">
  ): Promise<UpdateResult<RecordType>> {
    const result = await getProvider(resourceType).saveOrUpdate(
      [params.data].flat(),
      {
        isUpdate: true,
        meta: params.meta ?? {},
      }
    );
    return {data: (result as RecordType[])[0]};
  },
  async create<RecordType extends RaRecord = ApiRecord>(
    resourceType: string,
    params: CreateParams
  ): Promise<CreateResult<RecordType>> {
    const result = await getProvider(resourceType).saveOrUpdate(
      resourceType === "students" ||
        resourceType === "teachers" ||
        resourceType === "monitors"
        ? toEnabledUsers([params.data])
        : [params.data],
      params
    );
    return {data: (result as RecordType[])[0]};
  },
  async delete<RecordType extends RaRecord = ApiRecord>(
    resourceType: string,
    params: DeleteParams<RecordType>
  ): Promise<DeleteResult<RecordType>> {
    const result = await getProvider(resourceType).delete(
      toProviderId(params.id)
    );
    return {data: result as RecordType};
  },
  deleteMany: () => {
    throw new Error("Not Implemented");
  },
  getMany: notImplemented,
  getManyReference: notImplemented,
  updateMany: notImplemented,
};

const toEnabledUsers = <T extends object>(
  users: T[]
): Array<T & {status: EnableStatus}> => {
  const enabledUsers = [];
  for (const user of users) {
    const enabledUser = Object.assign(user, {status: EnableStatus.ENABLED});
    enabledUsers.push(enabledUser);
  }
  return enabledUsers;
};

export default dataProvider;
