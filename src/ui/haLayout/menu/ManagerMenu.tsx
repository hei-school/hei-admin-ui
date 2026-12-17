import {HeiListMenuItem} from "@/ui/haLayout/menu/common";
import {ListMenu, ListMenuItem, SingleMenu} from "@/ui/haLayout/menu/utils";
import {
  Newspaper as AnnouncementIcon,
  Archive as ArchiveIcon,
  ReportProblem as ComplaintIcon,
  ListAlt as ComplaintListIcon,
  SupervisorAccount as ComplaintRoutingIcon,
  SafetyDivider as CorIcon,
  PostAdd as CreateFeesIcon,
  AccountBalanceWallet as CreditPaymentsIcon,
  Inventory as DocsIcon,
  HistoryEdu as DocumensoIcon,
  EditCalendar,
  EventBusy,
  CalendarMonth as EventIcon,
  AttachMoney as FeesIcon,
  GradeOutlined as GradeIcon,
  Group as GroupIcon,
  LibraryBooksOutlined as LibraryIcon,
  SupervisedUserCircle as MonitorIcon,
  MenuBook as PromotionIcon,
  QrCodeScanner,
  PublishedWithChanges as RemedialIcon,
  Campaign as SmsCampaignIcon,
  GroupWork as SmsContactGroupIcon,
  Contacts as SmsContactIcon,
  Sms as SmsIcon,
  School as StudentIcon,
  People as StudentListIcon,
  Work as TeachersIcon,
  CurrencyExchange as TransactionsIcon,
} from "@mui/icons-material";
import {Box} from "@mui/material";

const ManagerMenu = () => {
  return (
    <Box>
      <SingleMenu to="/teachers" label="Enseignants" icon={<TeachersIcon />} />
      <SingleMenu
        to="/monitors"
        label="Moniteurs"
        icon={<MonitorIcon />}
        data-testid="monitors-menu"
      />
      <ListMenu
        label="Étudiants"
        icon={<StudentIcon />}
        data-testid="students-menu"
      >
        <ListMenuItem
          label="Liste des étudiants"
          icon={<StudentListIcon />}
          to="/students"
        />
        <ListMenuItem
          data-testid="badge-scan"
          label="Scanner un badge"
          icon={<QrCodeScanner />}
          to="/badges/scan"
        />
      </ListMenu>
      <ListMenu label="Frais" icon={<FeesIcon />} data-testid="fees-menu">
        <ListMenuItem
          label="Création des frais"
          icon={<CreateFeesIcon />}
          to="/fees/create"
          data-testid="create-fees-menu"
        />
        <ListMenuItem
          label="Liste des paiements par crédit"
          icon={<CreditPaymentsIcon />}
          to="/credit-payments"
        />
        <ListMenuItem
          label="Frais à archiver"
          icon={<ArchiveIcon />}
          to="/fees-to-archive"
        />
        <ListMenuItem
          label="Transactions (Mobile Money)"
          icon={<TransactionsIcon />}
          to="/transactions"
        />
        <ListMenuItem
          label="Frais (en retard par défaut)"
          icon={<FeesIcon />}
          to="/fees"
        />
      </ListMenu>
      <ListMenu data-testid="docs" label="Documents" icon={<DocsIcon />}>
        <HeiListMenuItem />
        <ListMenuItem
          to="/documenso-documents"
          label="Documenso"
          data-testid="documenso-documents-menu"
          icon={<DocumensoIcon />}
        />
      </ListMenu>
      <SingleMenu
        to="/promotions"
        label="Promotions"
        data-testid="promotions-menu"
        icon={<PromotionIcon />}
      />
      <SingleMenu
        to="/course"
        label="Cours"
        data-testid="course-menu"
        icon={<LibraryIcon />}
      />
      <SingleMenu
        to="/exams"
        label="Examens"
        data-testid="exams-menu"
        icon={<GradeIcon />}
      />
      <SingleMenu
        to="/retakeExams-sessions"
        label="Rattrapages"
        data-testid="retakeExamsSessions-menu"
        icon={<RemedialIcon />}
      />
      <SingleMenu
        data-testid="event-cor"
        to="/cor"
        label="Liste des COR"
        icon={<CorIcon />}
      />
      <ListMenu
        label="Réclamations"
        icon={<ComplaintIcon />}
        data-testid="complaints-menu"
      >
        <ListMenuItem
          label="Liste des réclamations"
          icon={<ComplaintListIcon />}
          to="/complaints"
        />
        <ListMenuItem
          label="Assignements des managers"
          icon={<ComplaintRoutingIcon />}
          to="/complaint-routings"
        />
      </ListMenu>
      <SingleMenu to="/groups" label="Groupes" icon={<GroupIcon />} />
      <SingleMenu
        to="/announcements"
        label="Annonces"
        icon={<AnnouncementIcon />}
      />
      <ListMenu
        icon={<EditCalendar />}
        label="Pointage"
        data-testid="event-point"
      >
        <ListMenuItem
          data-testid="event-menu"
          to="/events"
          label="Présences"
          icon={<EventIcon />}
        />
        <ListMenuItem
          data-testid="event-missing"
          to="/event_participants"
          label="Liste des absents"
          icon={<EventBusy />}
        />
      </ListMenu>
      <ListMenu label="SMS" icon={<SmsIcon />} data-testid="sms-menu">
        <ListMenuItem
          label="Campagnes"
          icon={<SmsCampaignIcon />}
          to="/sms-campaigns"
        />
        <ListMenuItem
          label="Groupes de contacts"
          icon={<SmsContactGroupIcon />}
          to="/sms-contact-groups"
        />
        <ListMenuItem
          label="Contacts"
          icon={<SmsContactIcon />}
          to="/sms-contacts"
        />
      </ListMenu>
    </Box>
  );
};

export default ManagerMenu;
