import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  type DatePickerValue,
  DsAccordionComponent,
  type DsAccordionItem,
  DsAlertComponent,
  DsBadgeComponent,
  DsBreadcrumbComponent,
  type DsBreadcrumbItem,
  DsButtonComponent,
  DsCardsComponent,
  DsCheckboxComponent,
  DsColorPickerComponent,
  DsDatePickerComponent,
  DsDividerComponent,
  DsDropdownComponent,
  type DsDropdownItem,
  DsEmptyComponent,
  DsFormComponent,
  DsFormFieldComponent,
  DsImageComponent,
  DsInputComponent,
  DsModalComponent,
  DsNotificationAlertComponent,
  DsPaginationComponent,
  DsPopoverComponent,
  DsProgressComponent,
  DsQrcodeComponent,
  DsRadioButtonComponent,
  type DsRadioOption,
  DsRateComponent,
  DsResultComponent,
  DsSelectComponent,
  type DsSelectOption,
  DsSidebarComponent,
  type DsSidebarItem,
  type DsSidebarProfile,
  type DsSidebarSection,
  type DsSidebarSubItem,
  DsSkeletonComponent,
  DsSliderComponent,
  DsSnackbarComponent,
  DsSpinComponent,
  type DsStepItem,
  DsStepsComponent,
  DsSwitchComponent,
  DsTabComponent,
  type DsTabItem,
  DsTableComponent,
  type DsTableColumn,
  type DsTableRow,
  DsTagsComponent,
  DsTextAreaComponent,
  DsTimelineComponent,
  type DsTimelineItem,
  DsTitleSubtitleComponent,
  DsTourComponent,
  type DsTourStep,
  DsUploadComponent,
  type DsUploadFile,
  type SliderValue,
} from '../../shared/components';

interface PaletteSwatch {
  readonly token: string;
  readonly cssVar: string;
  readonly hex: string;
}

@Component({
  selector: 'ds-showcase-page',
  imports: [
    ReactiveFormsModule,
    DsTitleSubtitleComponent,
    DsDividerComponent,
    DsBadgeComponent,
    DsTagsComponent,
    DsSkeletonComponent,
    DsSpinComponent,
    DsImageComponent,
    DsQrcodeComponent,
    DsButtonComponent,
    DsSidebarComponent,
    DsBreadcrumbComponent,
    DsPaginationComponent,
    DsTabComponent,
    DsStepsComponent,
    DsDropdownComponent,
    DsFormComponent,
    DsFormFieldComponent,
    DsInputComponent,
    DsTextAreaComponent,
    DsCheckboxComponent,
    DsRadioButtonComponent,
    DsSwitchComponent,
    DsSelectComponent,
    DsSliderComponent,
    DsRateComponent,
    DsDatePickerComponent,
    DsColorPickerComponent,
    DsUploadComponent,
    DsCardsComponent,
    DsAccordionComponent,
    DsTableComponent,
    DsTimelineComponent,
    DsEmptyComponent,
    DsResultComponent,
    DsProgressComponent,
    DsAlertComponent,
    DsNotificationAlertComponent,
    DsSnackbarComponent,
    DsModalComponent,
    DsPopoverComponent,
    DsTourComponent,
  ],
  templateUrl: './showcase.page.html',
  styleUrl: './showcase.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShowcasePageComponent {
  private readonly document = inject(DOCUMENT);

  protected readonly theme = signal<'light' | 'dark'>('light');
  protected readonly searchQuery = signal<string>('');
  protected readonly activeCategory = signal<string>('all');
  protected readonly navSidebarCollapsed = signal<boolean>(false);
  protected readonly mobileNavOpen = signal<boolean>(false);
  protected readonly activeNavId = signal<string | null>('all');
  protected readonly highlightedCompId = signal<string | null>(null);
  private highlightTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly paletteSwatches: readonly PaletteSwatch[] = [
    { token: 'color-1', cssVar: 'var(--color-1)', hex: '#f2e3c6' },
    { token: 'color-2', cssVar: 'var(--color-2)', hex: '#ffc6a5' },
    { token: 'color-3', cssVar: 'var(--color-3)', hex: '#e6324b' },
    { token: 'color-4', cssVar: 'var(--color-4)', hex: '#2b2b2b' },
    { token: 'color-5', cssVar: 'var(--color-5)', hex: '#353634' },
    { token: 'color-6', cssVar: 'var(--color-6)', hex: '#011498' },
    { token: 'color-7', cssVar: 'var(--color-7)', hex: '#30143A' },
    { token: 'color-8', cssVar: 'var(--color-8)', hex: '#E2D6F3' },
    { token: 'color-9', cssVar: 'var(--color-9)', hex: '#71749B' },
    { token: 'color-10', cssVar: 'var(--color-10)', hex: '#AFA7C3' },
    { token: 'color-11', cssVar: 'var(--color-11)', hex: '#171e94' },
    { token: 'color-12', cssVar: 'var(--color-12)', hex: '#064ef8' },
    { token: 'color-13', cssVar: 'var(--color-13)', hex: '#2555e8' },
    { token: 'color-14', cssVar: 'var(--color-14)', hex: '#2a326d' },
    { token: 'color-15', cssVar: 'var(--color-15)', hex: '#f0ddff' },
  ];

  protected readonly categoryTabs: readonly DsTabItem[] = [
    { id: 'all', label: 'Vitrine Completa', icon: 'grid_view', badge: 40 },
    { id: 'group-1', label: '1. Fundação', icon: 'foundation', badge: 8 },
    { id: 'group-2', label: '2. Ações & Nav', icon: 'explore', badge: 7 },
    { id: 'group-3', label: '3. Formulários', icon: 'edit_note', badge: 12 },
    { id: 'group-4', label: '4. Dados & Containers', icon: 'view_quilt', badge: 7 },
    { id: 'group-5', label: '5. Feedback & Overlays', icon: 'notifications_active', badge: 6 },
  ];

  protected readonly navSections: readonly DsSidebarSection[] = [
    {
      id: 'overview',
      title: 'Vitrine',
      items: [
        { id: 'all', label: 'Todos os Componentes', icon: 'grid_view', count: 40 },
      ],
    },
    {
      id: 'groups',
      title: 'Sessões do Sistema',
      items: [
        {
          id: 'group-1',
          label: 'Fundação & Tipografia',
          icon: 'foundation',
          count: 8,
          children: [
            { id: 'comp-title-subtitle', label: 'Title & Subtitle' },
            { id: 'comp-divider', label: 'Divider' },
            { id: 'comp-badge', label: 'Badge' },
            { id: 'comp-tags', label: 'Tags' },
            { id: 'comp-skeleton', label: 'Skeleton' },
            { id: 'comp-spin', label: 'Spin' },
            { id: 'comp-image', label: 'Image' },
            { id: 'comp-qrcode', label: 'QRCode' },
          ],
        },
        {
          id: 'group-2',
          label: 'Ações & Navegação',
          icon: 'explore',
          count: 7,
          children: [
            { id: 'comp-button', label: 'Button' },
            { id: 'comp-sidebar', label: 'Sidebar' },
            { id: 'comp-breadcrumb', label: 'Breadcrumb' },
            { id: 'comp-pagination', label: 'Pagination' },
            { id: 'comp-tab', label: 'Tab' },
            { id: 'comp-steps', label: 'Steps' },
            { id: 'comp-dropdown', label: 'Dropdown' },
          ],
        },
        {
          id: 'group-3',
          label: 'Formulários & Controles',
          icon: 'edit_note',
          count: 12,
          children: [
            { id: 'comp-form', label: 'Form' },
            { id: 'comp-input', label: 'Input' },
            { id: 'comp-text-area', label: 'Text Area' },
            { id: 'comp-checkbox', label: 'Checkbox' },
            { id: 'comp-radio-button', label: 'Radio Button' },
            { id: 'comp-switch', label: 'Switch' },
            { id: 'comp-select', label: 'Select' },
            { id: 'comp-slider', label: 'Slider' },
            { id: 'comp-rate', label: 'Rate' },
            { id: 'comp-date-picker', label: 'Date Picker' },
            { id: 'comp-color-picker', label: 'Color Picker' },
            { id: 'comp-upload', label: 'Upload' },
          ],
        },
        {
          id: 'group-4',
          label: 'Dados & Containers',
          icon: 'view_quilt',
          count: 7,
          children: [
            { id: 'comp-cards', label: 'Cards' },
            { id: 'comp-accordion', label: 'Accordion' },
            { id: 'comp-table', label: 'Table' },
            { id: 'comp-timeline', label: 'Timeline' },
            { id: 'comp-empty', label: 'Empty' },
            { id: 'comp-result', label: 'Result' },
            { id: 'comp-progress', label: 'Progress' },
          ],
        },
        {
          id: 'group-5',
          label: 'Feedback & Overlays',
          icon: 'notifications_active',
          count: 6,
          children: [
            { id: 'comp-alert', label: 'Alert' },
            { id: 'comp-notification-alert', label: 'Notification Alert' },
            { id: 'comp-snackbar', label: 'Snackbar' },
            { id: 'comp-modal', label: 'Modal' },
            { id: 'comp-popover', label: 'Popover' },
            { id: 'comp-tour', label: 'Tour' },
          ],
        },
      ],
    },
  ];

  protected readonly navProfile: DsSidebarProfile = {
    initials: 'BM',
    name: 'Bruna Marcelle',
    role: 'Admin',
  };

  // Grupo 1 states
  protected readonly angularTagSelected = signal(true);
  protected readonly removableTags = signal(['Zoneless', 'Signals', 'Strict']);

  // Grupo 2 states
  protected readonly buttonLoading = signal(false);
  protected readonly specimenSidebarCollapsed = signal(false);
  protected readonly specimenDrawerOpen = signal(false);
  protected readonly specimenSidebarActive = signal<string | null>('color-tokens');
  protected readonly specimenSidebarSections: readonly DsSidebarSection[] = [
    {
      id: 'foundations',
      title: 'Foundations',
      items: [
        { id: 'color-tokens', label: 'Color Tokens', icon: 'palette', count: 15 },
        {
          id: 'architecture',
          label: 'Architecture',
          icon: 'layers',
          children: [
            { id: 'host-mixins', label: ':host Mixins' },
            { id: 'bem-partials', label: 'BEM Partials' },
          ],
        },
      ],
    },
    {
      id: 'catalog',
      title: 'Catalog',
      items: [
        { id: 'components', label: 'Components', icon: 'widgets', count: 40 },
        { id: 'legacy-lab', label: 'Legacy Lab', icon: 'science', disabled: true },
      ],
    },
  ];

  protected readonly breadcrumbItems: readonly DsBreadcrumbItem[] = [
    { id: 'root', label: 'Root', icon: 'home', href: '#top' },
    { id: 'ds', label: 'Design System', href: '#top' },
    { id: 'modules', label: 'Shared', href: '#top' },
    { id: 'components', label: 'Components' },
  ];
  protected readonly currentPage = signal(2);
  protected readonly pageSize = signal(25);
  protected readonly demoTabs: readonly DsTabItem[] = [
    { id: 'tokens', label: 'Tokens', icon: 'palette' },
    { id: 'api', label: 'Signals API', badge: 'v21' },
    { id: 'deprecated', label: 'Zone.js', disabled: true },
  ];
  protected readonly demoActiveTab = signal('tokens');
  protected readonly stepsItems: readonly DsStepItem[] = [
    { id: 's1', label: 'Tokens', description: 'Paleta & tema' },
    { id: 's2', label: 'SCSS', description: 'Mixins :host' },
    { id: 's3', label: 'Build', description: 'Strict check' },
    { id: 's4', label: 'Lint', status: 'error', description: 'Revisão' },
  ];
  protected readonly activeStepIndex = signal(1);
  protected readonly dropdownItems: readonly DsDropdownItem[] = [
    { id: 'tokens', label: 'SCSS Tokens', icon: 'check' },
    { id: 'spec', label: 'Component Spec', icon: 'code' },
    { id: 'theme', label: 'Theme Map', icon: 'palette' },
    { id: 'reset', label: 'Resetar Padrões', icon: 'restart_alt', danger: true, dividerBefore: true },
  ];
  protected readonly selectedDropdownId = signal<string | null>('tokens');

  // Grupo 3 states
  protected readonly specForm = new FormGroup({
    selector: new FormControl('ds-button', { nonNullable: true, validators: [Validators.required] }),
    notes: new FormControl(':host { display: block; }', { nonNullable: true }),
    zoneless: new FormControl(true, { nonNullable: true }),
  });
  protected readonly formSubmittedMessage = signal<string | null>(null);
  protected readonly inputSearchVal = signal('');
  protected readonly inputClearableVal = signal('Atelier Design System');
  protected readonly textAreaVal = signal(':host { display: block; }');
  protected readonly checkUnchecked = signal(false);
  protected readonly checkChecked = signal(true);
  protected readonly checkIndeterminate = signal(true);
  protected readonly radioOptions: readonly DsRadioOption[] = [
    { value: 'light', label: 'Light Mode', caption: 'Warm cream & lavender' },
    { value: 'dark', label: 'Dark Mode', caption: 'Deep charcoal & plum' },
    { value: 'locked', label: 'Legacy Theme', disabled: true },
  ];
  protected readonly radioValue = signal<string | null>('light');
  protected readonly switchOff = signal(false);
  protected readonly switchOn = signal(true);
  protected readonly selectOptions: readonly DsSelectOption[] = [
    { value: 'catamaran', label: 'Catamaran', icon: 'font_download' },
    { value: 'signals', label: 'Angular Signals', icon: 'bolt' },
    { value: 'scss', label: 'Pure SCSS', icon: 'palette' },
    { value: 'legacy', label: 'Angular Material', disabled: true },
  ];
  protected readonly singleSelectValue = signal<string | readonly string[] | null>('catamaran');
  protected readonly multiSelectValue = signal<string | readonly string[] | null>(['catamaran', 'signals']);
  protected readonly sliderSingle = signal<SliderValue>(62);
  protected readonly sliderRange = signal<SliderValue>([25, 75]);
  protected readonly ratingValue = signal(4.5);
  protected readonly singleDate = signal<DatePickerValue>('2026-12-10');
  protected readonly rangeDate = signal<DatePickerValue>({ start: '2026-12-07', end: '2026-12-10' });
  protected readonly pickedColor = signal('#064ef8');
  protected readonly uploadedFiles = signal<readonly DsUploadFile[]>([
    { id: '1', name: '_tokens.scss', size: 4210, type: 'text/scss', progress: 100, status: 'done' },
  ]);

  // Grupo 4 states
  protected readonly accordionItems: readonly DsAccordionItem[] = [
    {
      id: 'tokens',
      title: 'Token Architecture (Expanded)',
      icon: 'tune',
      content: 'Uses :host CSS custom properties for Light and Dark mode switching without ViewEncapsulation leaks.',
    },
    {
      id: 'mixins',
      title: 'SCSS Mixin Structure',
      content: 'Modular BEM partials imported via stylePreprocessorOptions.includePaths.',
    },
  ];
  protected readonly accordionExpanded = signal<readonly string[]>(['tokens']);
  protected readonly tableColumns: readonly DsTableColumn[] = [
    { key: 'token', label: 'Token', sortable: true, monospace: true },
    { key: 'role', label: 'Role', sortable: true },
    { key: 'value', label: 'Value', sortable: true, align: 'right', monospace: true },
  ];
  protected readonly tableRows: readonly DsTableRow[] = [
    { id: '1', token: '--color-12', role: 'Primary Light', value: '#064ef8' },
    { id: '2', token: '--color-13', role: 'Primary Dark', value: '#2555e8' },
    { id: '3', token: '--color-3', role: 'Danger Accent', value: '#e6324b' },
    { id: '4', token: '--color-1', role: 'Warm Cream', value: '#f2e3c6' },
  ];
  protected readonly selectedTableRows = signal<readonly string[]>(['1']);
  protected readonly timelineItems: readonly DsTimelineItem[] = [
    {
      id: 't1',
      timestamp: '10:42',
      title: 'Palette Tokens Locked',
      description: '15 cores mapeadas para variáveis semânticas Light/Dark.',
      tone: 'primary',
      icon: 'palette',
    },
    {
      id: 't2',
      timestamp: '10:48',
      title: '40 Componentes Compilados',
      description: '100% Standalone + Signals + ControlValueAccessor.',
      tone: 'success',
      icon: 'check',
    },
    {
      id: 't3',
      timestamp: '11:05',
      title: 'Auditoria WCAG AA',
      description: 'Contraste, focus-ring e touch-target 44x44px verificados.',
      tone: 'neutral',
    },
  ];
  protected readonly progressValue = signal(72);

  // Grupo 5 states
  protected readonly alertInfoOpen = signal(true);
  protected readonly alertSuccessOpen = signal(true);
  protected readonly alertWarnOpen = signal(true);
  protected readonly alertErrorOpen = signal(true);
  protected readonly inlineToastOpen = signal(true);
  protected readonly floatingToastOpen = signal(false);
  protected readonly inlineSnackbarOpen = signal(true);
  protected readonly fixedSnackbarOpen = signal(false);
  protected readonly modalOpen = signal(false);
  protected readonly popoverOpen = signal(false);
  protected readonly tourInlineOpen = signal(true);
  protected readonly tourOverlayOpen = signal(false);
  protected readonly tourStep = signal(0);
  protected readonly tourSteps: readonly DsTourStep[] = [
    {
      id: 'step-1',
      targetLabel: 'Theme Switcher',
      title: 'Alternância Light & Dark',
      description: 'Alterne [data-theme] no topo para inspecionar todos os 40 componentes nos dois temas.',
    },
    {
      id: 'step-2',
      targetLabel: 'Busca Instantânea',
      title: 'Filtro por Nome ou Seletor',
      description: 'Use a busca da vitrine para localizar rapidamente qualquer componente (ex.: ds-modal, table, picker).',
    },
    {
      id: 'step-3',
      targetLabel: 'Signals & CVA',
      title: 'Formulários Reativos & Zoneless',
      description: 'Todos os controles funcionam com Signal model() e ReactiveFormsModule sem Zone.js.',
    },
  ];

  private readonly groupCatalog: Readonly<Record<string, readonly string[]>> = {
    'group-1': [
      '01 title subtitle ds-title-subtitle tipografia titulo subtitulo kicker',
      '02 divider ds-divider separador linha divisor',
      '03 badge ds-badge contador pill dot status',
      '04 tags ds-tags chip etiqueta removivel selecionavel',
      '05 skeleton ds-skeleton shimmer loading placeholder',
      '06 spin ds-spin spinner carregando loading',
      '07 image ds-image imagem foto aspect ratio',
      '08 qrcode ds-qrcode qr code matriz svg',
    ],
    'group-2': [
      '09 button ds-button botao acao primary secondary outline ghost danger',
      '10 sidebar ds-sidebar menu lateral rail drawer navegacao',
      '11 breadcrumb ds-breadcrumb trilha navegacao caminho',
      '12 pagination ds-pagination paginacao pagina',
      '13 tab ds-tab abas tabs tablist',
      '14 steps ds-steps etapas passo stepper',
      '15 dropdown ds-dropdown menu flutuante opcoes',
    ],
    'group-3': [
      '16 form ds-form ds-form-field formulario campo validacao',
      '17 input ds-input campo texto busca clearable',
      '18 text-area ds-text-area textarea texto multilinha contador',
      '19 checkbox ds-checkbox caixa selecao indeterminate',
      '20 radio-button ds-radio-button radio grupo opcao unica',
      '21 switch ds-switch toggle alternador booleano',
      '22 select ds-select combobox multi-select tags',
      '23 slider ds-slider barra intervalo range',
      '24 rate ds-rate estrelas avaliacao rating',
      '25 date-picker ds-date-picker calendario data range',
      '26 color-picker ds-color-picker cor paleta hex matiz',
      '27 upload ds-upload arquivo dropzone drag drop',
    ],
    'group-4': [
      '28 cards ds-cards cartao card container media',
      '29 accordion ds-accordion sanfona expansivel painel',
      '30 table ds-table tabela ordenavel selecionavel dados',
      '31 timeline ds-timeline linha do tempo cronologico',
      '32 empty ds-empty estado vazio placeholder',
      '33 result ds-result resultado feedback sucesso erro',
      '34 progress ds-progress progresso barra anel circular',
    ],
    'group-5': [
      '35 alert ds-alert alerta banner aviso erro',
      '36 notification-alert ds-notification-alert toast notificacao flutuante',
      '37 snackbar ds-snackbar barra inferior mensagem',
      '38 modal ds-modal dialogo janela overlay focus trap',
      '39 popover ds-popover balao contextual seta',
      '40 tour ds-tour onboarding guia etapas spotlight',
    ],
  };

  protected readonly hasAnyVisibleCard = computed(() => {
    const cat = this.activeCategory();
    const groups = cat === 'all' ? Object.keys(this.groupCatalog) : [cat];
    return groups.some((g) => this.isGroupVisible(g));
  });

  constructor() {
    effect(() => {
      this.document.documentElement.setAttribute('data-theme', this.theme());
    });
  }

  protected toggleTheme(): void {
    this.theme.update((current) => (current === 'light' ? 'dark' : 'light'));
  }

  protected onCategoryTabChange(tabId: string): void {
    this.activeCategory.set(tabId);
    this.activeNavId.set(tabId);
  }

  protected onNavSelect(item: DsSidebarItem | DsSidebarSubItem): void {
    this.activeNavId.set(item.id);

    if (item.id === 'all') {
      this.activeCategory.set('all');
      this.highlightedCompId.set(null);
      this.document.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (item.id.startsWith('comp-')) {
      if (this.searchQuery().trim()) {
        this.searchQuery.set('');
      }
      if (this.activeCategory() !== 'all') {
        this.activeCategory.set('all');
      }
      this.highlightedCompId.set(item.id);
      if (this.highlightTimer) {
        clearTimeout(this.highlightTimer);
      }
      this.highlightTimer = setTimeout(() => {
        this.highlightedCompId.set(null);
      }, 2500);

      setTimeout(() => {
        const targetEl = this.document.getElementById(item.id);
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 20);
      return;
    }

    this.activeCategory.set(item.id);
    this.document.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected clearFilters(): void {
    this.searchQuery.set('');
    this.activeCategory.set('all');
    this.activeNavId.set('all');
  }

  protected isGroupVisible(groupId: string): boolean {
    const cat = this.activeCategory();
    if (cat !== 'all' && cat !== groupId) {
      return false;
    }
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) {
      return true;
    }
    return (this.groupCatalog[groupId] ?? []).some((entry) => entry.includes(q));
  }

  protected isCardVisible(groupId: string, keywords: string): boolean {
    const cat = this.activeCategory();
    if (cat !== 'all' && cat !== groupId) {
      return false;
    }
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) {
      return true;
    }
    return keywords.toLowerCase().includes(q);
  }

  protected removeTag(tag: string): void {
    this.removableTags.update((list) => list.filter((item) => item !== tag));
  }

  protected resetTags(): void {
    this.removableTags.set(['Zoneless', 'Signals', 'Strict']);
  }

  protected triggerButtonLoading(): void {
    this.buttonLoading.set(true);
    setTimeout(() => this.buttonLoading.set(false), 1200);
  }

  protected onFormSubmit(): void {
    const { selector, zoneless } = this.specForm.getRawValue();
    this.formSubmittedMessage.set(`Salvo: ${selector} (zoneless=${String(zoneless)})`);
  }

  protected restoreAlerts(): void {
    this.alertInfoOpen.set(true);
    this.alertSuccessOpen.set(true);
    this.alertWarnOpen.set(true);
    this.alertErrorOpen.set(true);
    this.inlineToastOpen.set(true);
    this.inlineSnackbarOpen.set(true);
    this.tourInlineOpen.set(true);
  }
}
