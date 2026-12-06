import type {Language, SignalReasonCode} from '../types.ts';

export const REFERRAL_URL = 'http://reg.pocketion.top/';

export interface TokenPack {
  tokens: 100 | 200 | 400 | 1000;
  priceUsd: string;
  cryptoPriceUsd: string;
  tagKey?: 'popular' | 'best';
}

export const TOKEN_PACKS: TokenPack[] = [
  {tokens: 100, priceUsd: '$7.5', cryptoPriceUsd: '$6'},
  {tokens: 200, priceUsd: '$12.5', cryptoPriceUsd: '$10'},
  {tokens: 400, priceUsd: '$22.5', cryptoPriceUsd: '$18', tagKey: 'popular'},
  {tokens: 1000, priceUsd: '$49.99', cryptoPriceUsd: '$39.99', tagKey: 'best'},
];

export interface Translations {
  brandName: string;
  nav: {
    home: string;
    trading: string;
    tokens: string;
    profile: string;
  };
  header: {
    connectAccount: string;
    demoAccess: string;
    realAccess: string;
    tokensUnit: string;
  };
  landing: {
    heroTitleTop: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    primaryCta: string;
    goToTradingCta: string;
    secondaryCta: string;
    metric1Val: string;
    metric1Label: string;
    metric2Val: string;
    metric2Label: string;
    metric3Val: string;
    metric3Label: string;
    previewStatusActive: string;
    previewPair: string;
    previewBalance: string;
    previewProfit: string;
    previewCycles: string;
    howTitle: string;
    howSubtitle: string;
    steps: Array<{num: string; title: string; desc: string}>;
  };
  connectModal: {
    badgeAccess: string;
    title: string;
    subtitle: string;
    registerBtn: string;
    alreadyRegisteredDivider: string;
    emailLabel: string;
    emailPlaceholder: string;
    continueBtn: string;
    step2Title: string;
    step2Subtitle: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    riskCheckbox: string;
    backBtn: string;
    submitBtn: string;
    submittingBtn: string;
    poAuthFailedError: string;
    noSubscriptionNote: string;
  };
  trading: {
    title: string;
    serverConnected: string;
    demoModeActive: string;
    realModeActive: string;
    strategySummary: string;
    changeStrategy: string;
    settingsBtn: string;
    kpiBalance: string;
    kpiOpenTrades: string;
    kpiProfit: string;
    kpiAccountType: string;
    accountDemo: string;
    accountReal: string;
    sessionChartTitle: string;
    waitingStart: string;
    sessionRunning: string;
    sessionStopped: string;
    sessionResult: string;
    cyclesLabel: string;
    newSessionBtn: string;
    accountTypeLabel: string;
    stakeLabel: string;
    selectedStake: string;
    startTradingBtn: string;
    stopTradingBtn: string;
    realPromoTitle: string;
    realPromoDesc: string;
    realPromoBonus: string;
    switchToRealBtn: string;
    buyTokensBtn: string;
    signalsTitle: string;
    callBtn: string;
    putBtn: string;
    callLabel: string;
    putLabel: string;
    neutralLabel: string;
    payoutLabel: string;
    confidenceLabel: string;
    ledgerTitle: string;
    colCycle: string;
    colAsset: string;
    colStake: string;
    colResult: string;
    colTotal: string;
    emptyLedger: string;
    reasons: Record<SignalReasonCode, string>;
    notices: {
      stop_loss_hit: string;
      cycles_completed: string;
      no_tokens: string;
      insufficient_balance: string;
    };
  };
  settingsModal: {
    title: string;
    balancedTitle: string;
    balancedDesc: string;
    conservativeTitle: string;
    conservativeDesc: string;
    stopLabel: string;
    cyclesLabel: string;
    expiryLabel: string;
    manualTitle: string;
    manualDesc: string;
    enabledLabel: string;
    stopAfterLosses: string;
    maxCycles: string;
    expiry: string;
    languageLabel: string;
    saveBtn: string;
  };
  tokens: {
    promoKicker: string;
    promoTitleLine1: string;
    promoTitleLine2: string;
    promoDesc: string;
    currentBalanceLabel: string;
    popularTag: string;
    bestValueTag: string;
    cryptoPrefix: string;
    buyBtn: string;
    modalTitle: string;
    modalDesc: string;
    payCryptoBtn: string;
    payCardBtn: string;
    cancelBtn: string;
    purchasedNotice: string;
  };
  profile: {
    title: string;
    subtitle: string;
    pocketSyncTitle: string;
    pocketSyncDesc: string;
    emailLabel: string;
    uidLabel: string;
    demoBalanceInput: string;
    realBalanceInput: string;
    ssidInput: string;
    saveBalanceBtn: string;
    balanceSaved: string;
    depositSectionTitle: string;
    depositSectionDesc: string;
    checkDepositBtn: string;
    simulateDepositBtn: string;
    resetDepositBtn: string;
    resetDemoBtn: string;
    disconnectBtn: string;
    depositFound: string;
    noDepositFound: string;
    partnerTitle: string;
    partnerDesc: string;
    postbackRegLabel: string;
    postbackFtdLabel: string;
    workerEndpointLabel: string;
    strictModeLabel: string;
    strictModeDesc: string;
  };
  errors: {
    INVALID_EMAIL: string;
    PO_AUTH_FAILED: string;
    REFERRAL_REQUIRED: string;
    REGISTRATION_REQUIRED: string;
    DEPOSIT_REQUIRED_FOR_REAL: string;
    NO_TOKENS_FOR_REAL: string;
    INSUFFICIENT_BALANCE: string;
    GENERIC: string;
  };
  footer: {
    riskDisclaimer: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ru: {
    brandName: 'VEKTOR',
    nav: {
      home: 'Главная',
      trading: 'Торговля',
      tokens: 'Токены',
      profile: 'Профиль',
    },
    header: {
      connectAccount: 'Подключить аккаунт',
      demoAccess: 'Демо',
      realAccess: 'Реальный',
      tokensUnit: 'токенов',
    },
    landing: {
      heroTitleTop: 'VEKTOR',
      heroTitleAccent: 'AUTOTRADE',
      heroSubtitle:
        'Веб-терминал сигналов и автоматической торговли для Pocket Option. Без платных подписок: демо-торговля доступна сразу без депозита, а реальный счёт работает на системе токенов.',
      primaryCta: 'Подключить аккаунт',
      goToTradingCta: 'Перейти к торговле',
      secondaryCta: 'Как это работает',
      metric1Val: '4',
      metric1Label: 'стратегии риска',
      metric2Val: '24/7',
      metric2Label: 'без подписок и оплат',
      metric3Val: '$0',
      metric3Label: 'демо без депозита',
      previewStatusActive: 'Торговля активна',
      previewPair: 'EUR/USD OTC · выплата 92%',
      previewBalance: 'БАЛАНС',
      previewProfit: 'ПРИБЫЛЬ',
      previewCycles: 'ЦИКЛЫ',
      howTitle: 'Как это работает',
      howSubtitle: 'Четыре шага от подключения Pocket Option до автоматических сделок.',
      steps: [
        {
          num: '01',
          title: 'Подключите аккаунт',
          desc: 'Зарегистрируйтесь по партнёрской ссылке и войдите по почте и паролю Pocket Option.',
        },
        {
          num: '02',
          title: 'Выберите стратегию',
          desc: 'Задайте готовый пресет Balanced / Conservative или настройте циклы вручную.',
        },
        {
          num: '03',
          title: 'Укажите сумму сделки',
          desc: 'На демо-счёте депозит не нужен. Для реала пополните баланс и используйте токены.',
        },
        {
          num: '04',
          title: 'Бот торгует за вас',
          desc: 'Терминал анализирует EMA и RSI, открывает сделки и отображает баланс с Pocket Option.',
        },
      ],
    },
    connectModal: {
      badgeAccess: 'РЕАЛЬНЫЙ ДОСТУП',
      title: 'Подключить аккаунт',
      subtitle: 'Доступ только для рефералов — аккаунт Pocket Option должен быть зарегистрирован по нашей ссылке.',
      registerBtn: 'Зарегистрировать аккаунт на Pocket Option',
      alreadyRegisteredDivider: 'уже есть аккаунт по нашей ссылке',
      emailLabel: 'EMAIL',
      emailPlaceholder: 'you@example.com',
      continueBtn: 'Продолжить',
      step2Title: 'Пароль',
      step2Subtitle: 'Введите пароль Pocket Option — вход выполнит ваш локальный сервер.',
      passwordLabel: 'ПАРОЛЬ',
      passwordPlaceholder: '••••••••••••',
      riskCheckbox: 'Я понимаю, что это реальные сделки на реальные деньги, и беру на себя весь риск потери депозита.',
      backBtn: 'Назад',
      submitBtn: 'Войти в реальный аккаунт',
      submittingBtn: 'Проверка аккаунта...',
      poAuthFailedError: 'Pocket Option не принял почту или пароль.',
      noSubscriptionNote: 'Подписки не нужны. Демо открывается без депозита, реал — по системе токенов.',
    },
    trading: {
      title: 'Торговля',
      serverConnected: 'сервер подключён',
      demoModeActive: 'Демо-режим — без депозита',
      realModeActive: 'Реальная торговля — сервер подключён',
      strategySummary: 'Стратегия',
      changeStrategy: 'изменить',
      settingsBtn: 'Настройки',
      kpiBalance: 'БАЛАНС POCKET OPTION',
      kpiOpenTrades: 'ОТКРЫТО СДЕЛОК',
      kpiProfit: 'ПРИБЫЛЬ',
      kpiAccountType: 'ТИП СЧЁТА',
      accountDemo: 'Демо',
      accountReal: 'Реальный',
      sessionChartTitle: 'График сессии',
      waitingStart: 'Ожидание запуска',
      sessionRunning: 'Сессия активна',
      sessionStopped: 'Сессия остановлена',
      sessionResult: 'РЕЗУЛЬТАТ СЕССИИ',
      cyclesLabel: 'циклов',
      newSessionBtn: 'Новая сессия',
      accountTypeLabel: 'Тип счёта',
      stakeLabel: 'Сумма сделки',
      selectedStake: 'Выбрано',
      startTradingBtn: 'Начать торговлю',
      stopTradingBtn: 'Остановить сессию',
      realPromoTitle: 'ОТКРОЙ РЕАЛЬНЫЙ СЧЁТ',
      realPromoDesc: 'Демо — тренировка: прибыль отсюда не выводится. Внеси депозит — Real включится автоматически.',
      realPromoBonus: '+10 токенов за каждый $1 пополнения',
      switchToRealBtn: 'Проверить депозит',
      buyTokensBtn: 'Получить токены',
      signalsTitle: 'Живые сигналы рынка',
      callBtn: 'ВВЕРХ',
      putBtn: 'ВНИЗ',
      callLabel: 'ВВЕРХ',
      putLabel: 'ВНИЗ',
      neutralLabel: 'ОЖИДАНИЕ',
      payoutLabel: 'Выплата',
      confidenceLabel: 'Точность',
      ledgerTitle: 'Журнал сделок',
      colCycle: 'ЦИКЛ',
      colAsset: 'АКТИВ / НАПРАВЛЕНИЕ',
      colStake: 'СТАВКА',
      colResult: 'РЕЗУЛЬТАТ',
      colTotal: 'ИТОГ СЕССИИ',
      emptyLedger: 'Сделок пока нет — запустите автоторговлю или откройте сделку по сигналу.',
      reasons: {
        ema_bullish_cross: 'EMA 9 пересекла EMA 21 вверх',
        ema_bearish_cross: 'EMA 9 пересекла EMA 21 вниз',
        rsi_oversold_reversal: 'RSI в зоне перепроданности (< 34)',
        rsi_overbought_reversal: 'RSI в зоне перекупленности (> 66)',
        trend_continuation_up: 'Восходящий тренд выше EMA 21',
        trend_continuation_down: 'Нисходящий тренд ниже EMA 21',
        range_consolidation: 'Консолидация — ждём импульса',
      },
      notices: {
        stop_loss_hit: 'Сессия остановлена: достигнут лимит минусов подряд.',
        cycles_completed: 'Сессия завершена: выполнены все запланированные циклы.',
        no_tokens: 'Сессия остановлена: закончились токены для реального счёта.',
        insufficient_balance: 'Сессия остановлена: недостаточно средств на балансе.',
      },
    },
    settingsModal: {
      title: 'Настройки торговли',
      balancedTitle: 'Balanced',
      balancedDesc: 'Баланс риска и частоты входов',
      conservativeTitle: 'Conservative',
      conservativeDesc: 'Минимальная просадка, для минимальных депозитов',
      stopLabel: 'СТОП',
      cyclesLabel: 'ЦИКЛОВ',
      expiryLabel: 'ЭКСПИРАЦИЯ',
      manualTitle: 'Ручные настройки',
      manualDesc: 'Переопределите параметры пресета.',
      enabledLabel: 'Включено',
      stopAfterLosses: 'СТОП ПОСЛЕ МИНУСОВ',
      maxCycles: 'МАКС. ЦИКЛОВ',
      expiry: 'ЭКСПИРАЦИЯ',
      languageLabel: 'Язык интерфейса',
      saveBtn: 'Сохранить параметры',
    },
    tokens: {
      promoKicker: 'АКЦИЯ 2× ТОКЕНОВ',
      promoTitleLine1: 'Больше токенов',
      promoTitleLine2: '— больше сделок',
      promoDesc: '1 токен = один полный AI-цикл: скан рынка, паттерн и серия сделок. Нет токенов — нет сделок.',
      currentBalanceLabel: 'СЕЙЧАС У ТЕБЯ',
      popularTag: 'ПОПУЛЯРНЫЙ',
      bestValueTag: 'BEST VALUE',
      cryptoPrefix: 'крипта — ',
      buyBtn: 'Купить',
      modalTitle: 'Пополнение токенов для Реального счёта',
      modalDesc: 'Выберите способ начисления пакета токенов. Для Демо-торговли токены не расходуются.',
      payCryptoBtn: 'Оплатить криптой',
      payCardBtn: 'Оплатить картой',
      cancelBtn: 'Отмена',
      purchasedNotice: 'Токены зачислены на ваш баланс!',
    },
    profile: {
      title: 'Профиль и синхронизация Pocket Option',
      subtitle: 'Управление подключением, балансом Pocket Option, постбэками и проверкой депозита',
      pocketSyncTitle: 'Данные аккаунта Pocket Option',
      pocketSyncDesc: 'Здесь отображается ваш подключённый аккаунт и синхронизированный баланс Pocket Option.',
      emailLabel: 'Email аккаунта',
      uidLabel: 'Реферальный статус',
      demoBalanceInput: 'Демо-баланс Pocket Option ($)',
      realBalanceInput: 'Реальный баланс Pocket Option ($)',
      ssidInput: 'Токен сессии SSID (для автоторговли на брокере)',
      saveBalanceBtn: 'Обновить баланс на сайте',
      balanceSaved: 'Баланс синхронизирован',
      depositSectionTitle: 'Верификация депозита для Реального счёта',
      depositSectionDesc:
        'Для демо-торговли депозит не требуется. Чтобы включить реальный счёт и получить бонус +10 токенов за каждый $1 пополнения, подтвердите депозит на Pocket Option.',
      checkDepositBtn: 'Проверить депозит',
      simulateDepositBtn: 'Имитировать депозит $250 (+2500 токенов)',
      resetDepositBtn: 'Сбросить в режим «Без депозита»',
      resetDemoBtn: 'Сбросить Демо на $10,000',
      disconnectBtn: 'Отключить аккаунт',
      depositFound: 'Депозит подтверждён — реальный счёт активен.',
      noDepositFound: 'Депозит не найден — доступна демо-торговля без ограничений.',
      partnerTitle: 'Интеграция партнёрских Postback и Worker-синхронизации',
      partnerDesc:
        'Настройте эти URL в кабинете партнёрской программы Pocket Option и локальном Playwright/WebSocket воркере для автоматического детекта регистраций, депозитов, балансов и сделок.',
      postbackRegLabel: 'Postback регистрации (event=reg)',
      postbackFtdLabel: 'Postback депозита (event=ftd)',
      workerEndpointLabel: 'API локального воркера (Playwright + WebSocket)',
      strictModeLabel: 'Строгая проверка по партнёрскому Postback',
      strictModeDesc:
        'Если включено, войти смогут только Email, подтверждённые постбэком от Pocket Option. Все остальные получат ошибку «Pocket Option не принял почту или пароль».',
    },
    errors: {
      INVALID_EMAIL: 'Введите корректный Email.',
      PO_AUTH_FAILED: 'Pocket Option не принял почту или пароль.',
      REFERRAL_REQUIRED: 'Подтвердите согласие с условиями и рисками торговли.',
      REGISTRATION_REQUIRED: 'Сначала подключите аккаунт Pocket Option.',
      DEPOSIT_REQUIRED_FOR_REAL: 'Реальный счёт недоступен без депозита. Используйте Демо или внесите депозит.',
      NO_TOKENS_FOR_REAL: 'Для запуска цикла на реальном счёте нужен минимум 1 токен.',
      INSUFFICIENT_BALANCE: 'Недостаточно средств на выбранном балансе.',
      GENERIC: 'Произошла ошибка. Повторите попытку.',
    },
    footer: {
      riskDisclaimer:
        'Торговля бинарными опционами связана с высоким риском потери капитала. Демо-режим использует виртуальные средства.',
      copyright: 'VektorAI · AutoTrade & Signals',
    },
  },
  en: {
    brandName: 'VEKTOR',
    nav: {
      home: 'Home',
      trading: 'Trading',
      tokens: 'Tokens',
      profile: 'Profile',
    },
    header: {
      connectAccount: 'Connect Account',
      demoAccess: 'Demo',
      realAccess: 'Real',
      tokensUnit: 'tokens',
    },
    landing: {
      heroTitleTop: 'VEKTOR',
      heroTitleAccent: 'AUTOTRADE',
      heroSubtitle:
        'Web terminal for Pocket Option live signals and automated execution. Zero subscriptions: Demo trading is free without deposit, while Real mode runs on a token system.',
      primaryCta: 'Connect Account',
      goToTradingCta: 'Open Trading',
      secondaryCta: 'How it works',
      metric1Val: '4',
      metric1Label: 'risk strategies',
      metric2Val: '24/7',
      metric2Label: 'no subscriptions',
      metric3Val: '$0',
      metric3Label: 'demo without deposit',
      previewStatusActive: 'Trading active',
      previewPair: 'EUR/USD OTC · payout 92%',
      previewBalance: 'BALANCE',
      previewProfit: 'PROFIT',
      previewCycles: 'CYCLES',
      howTitle: 'How it works',
      howSubtitle: 'Four steps from connecting Pocket Option to automated session execution.',
      steps: [
        {
          num: '01',
          title: 'Connect account',
          desc: 'Register via our referral link and sign in with your Pocket Option email and password.',
        },
        {
          num: '02',
          title: 'Choose strategy',
          desc: 'Select Balanced / Conservative presets or configure cycles and stop limits manually.',
        },
        {
          num: '03',
          title: 'Set trade stake',
          desc: 'No deposit required for Demo. For Real mode, verify deposit and use cycle tokens.',
        },
        {
          num: '04',
          title: 'Bot trades for you',
          desc: 'Terminal scans EMA & RSI signals, opens trades, and tracks your Pocket Option balance.',
        },
      ],
    },
    connectModal: {
      badgeAccess: 'REAL ACCESS',
      title: 'Connect Account',
      subtitle: 'Referral access only — your Pocket Option account must be registered via our partner link.',
      registerBtn: 'Register account on Pocket Option',
      alreadyRegisteredDivider: 'already have a referral account',
      emailLabel: 'EMAIL',
      emailPlaceholder: 'you@example.com',
      continueBtn: 'Continue',
      step2Title: 'Password',
      step2Subtitle: 'Enter your Pocket Option password — your local server will handle sign-in.',
      passwordLabel: 'PASSWORD',
      passwordPlaceholder: '••••••••••••',
      riskCheckbox: 'I understand these are real-money trades and accept full risk of capital loss.',
      backBtn: 'Back',
      submitBtn: 'Sign in to account',
      submittingBtn: 'Verifying account...',
      poAuthFailedError: 'Pocket Option rejected email or password.',
      noSubscriptionNote: 'No paid subscriptions. Demo unlocks free without deposit; Real uses tokens.',
    },
    trading: {
      title: 'Trading',
      serverConnected: 'server connected',
      demoModeActive: 'Demo mode — no deposit required',
      realModeActive: 'Real trading — server connected',
      strategySummary: 'Strategy',
      changeStrategy: 'edit',
      settingsBtn: 'Settings',
      kpiBalance: 'POCKET OPTION BALANCE',
      kpiOpenTrades: 'OPEN TRADES',
      kpiProfit: 'PROFIT',
      kpiAccountType: 'ACCOUNT TYPE',
      accountDemo: 'Demo',
      accountReal: 'Real',
      sessionChartTitle: 'Session chart',
      waitingStart: 'Waiting to start',
      sessionRunning: 'Session active',
      sessionStopped: 'Session stopped',
      sessionResult: 'SESSION RESULT',
      cyclesLabel: 'cycles',
      newSessionBtn: 'New session',
      accountTypeLabel: 'Account type',
      stakeLabel: 'Trade amount',
      selectedStake: 'Selected',
      startTradingBtn: 'Start Trading',
      stopTradingBtn: 'Stop Session',
      realPromoTitle: 'UNLOCK REAL ACCOUNT',
      realPromoDesc: 'Demo is for practice: profits are virtual. Make a deposit to unlock Real mode automatically.',
      realPromoBonus: '+10 tokens per $1 deposited',
      switchToRealBtn: 'Check Deposit',
      buyTokensBtn: 'Get Tokens',
      signalsTitle: 'Live Market Signals',
      callBtn: 'CALL',
      putBtn: 'PUT',
      callLabel: 'CALL',
      putLabel: 'PUT',
      neutralLabel: 'WAIT',
      payoutLabel: 'Payout',
      confidenceLabel: 'Confidence',
      ledgerTitle: 'Trade Ledger',
      colCycle: 'CYCLE',
      colAsset: 'ASSET / BIAS',
      colStake: 'STAKE',
      colResult: 'RESULT',
      colTotal: 'SESSION P&L',
      emptyLedger: 'No trades yet — start AutoTrade or click a signal to place a trade.',
      reasons: {
        ema_bullish_cross: 'EMA 9 crossed above EMA 21',
        ema_bearish_cross: 'EMA 9 crossed below EMA 21',
        rsi_oversold_reversal: 'RSI oversold zone (< 34)',
        rsi_overbought_reversal: 'RSI overbought zone (> 66)',
        trend_continuation_up: 'Uptrend holding above EMA 21',
        trend_continuation_down: 'Downtrend holding below EMA 21',
        range_consolidation: 'Range consolidation — waiting impulse',
      },
      notices: {
        stop_loss_hit: 'Session stopped: consecutive loss limit reached.',
        cycles_completed: 'Session completed: all target cycles executed.',
        no_tokens: 'Session stopped: out of tokens for Real account.',
        insufficient_balance: 'Session stopped: insufficient balance.',
      },
    },
    settingsModal: {
      title: 'Trading Settings',
      balancedTitle: 'Balanced',
      balancedDesc: 'Balanced risk and entry frequency',
      conservativeTitle: 'Conservative',
      conservativeDesc: 'Minimal drawdown for smaller deposits',
      stopLabel: 'STOP',
      cyclesLabel: 'CYCLES',
      expiryLabel: 'EXPIRY',
      manualTitle: 'Manual settings',
      manualDesc: 'Override preset parameters.',
      enabledLabel: 'Enabled',
      stopAfterLosses: 'STOP AFTER LOSSES',
      maxCycles: 'MAX CYCLES',
      expiry: 'EXPIRATION',
      languageLabel: 'Interface language',
      saveBtn: 'Save settings',
    },
    tokens: {
      promoKicker: '2× TOKENS PROMO',
      promoTitleLine1: 'More tokens',
      promoTitleLine2: '— more trades',
      promoDesc: '1 token = one full AI cycle: market scan, pattern detection, and trade series. No tokens — no Real trades.',
      currentBalanceLabel: 'YOUR BALANCE',
      popularTag: 'POPULAR',
      bestValueTag: 'BEST VALUE',
      cryptoPrefix: 'crypto — ',
      buyBtn: 'Buy',
      modalTitle: 'Add Tokens for Real Account',
      modalDesc: 'Choose a payment method to credit your token pack. Demo trading consumes zero tokens.',
      payCryptoBtn: 'Pay with Crypto',
      payCardBtn: 'Pay with Card',
      cancelBtn: 'Cancel',
      purchasedNotice: 'Tokens added to your balance!',
    },
    profile: {
      title: 'Profile & Pocket Option Sync',
      subtitle: 'Manage linked account, synced Pocket Option balance, postbacks, and deposit verification',
      pocketSyncTitle: 'Pocket Option Account Details',
      pocketSyncDesc: 'Shows your connected account email and synced Pocket Option balance.',
      emailLabel: 'Account Email',
      uidLabel: 'Referral Status',
      demoBalanceInput: 'Pocket Option Demo Balance ($)',
      realBalanceInput: 'Pocket Option Real Balance ($)',
      ssidInput: 'Session SSID Token (for broker auto-execution)',
      saveBalanceBtn: 'Update Balance on Site',
      balanceSaved: 'Balance synced',
      depositSectionTitle: 'Real Account Deposit Verification',
      depositSectionDesc:
        'Demo trading requires no deposit. Confirm a Pocket Option deposit to unlock Real mode and receive +10 tokens per $1 deposited.',
      checkDepositBtn: 'Check Deposit',
      simulateDepositBtn: 'Simulate $250 Deposit (+2,500 tokens)',
      resetDepositBtn: 'Reset to No-Deposit',
      resetDemoBtn: 'Reset Demo to $10,000',
      disconnectBtn: 'Disconnect Account',
      depositFound: 'Deposit confirmed — Real account is unlocked.',
      noDepositFound: 'No deposit detected yet — unlimited Demo trading is active.',
      partnerTitle: 'Partner Postbacks & Worker Auto-Sync Setup',
      partnerDesc:
        'Configure these webhook URLs in your Pocket Option Affiliate dashboard and local Playwright/WebSocket worker to detect registrations, deposits, balances, and trade history automatically.',
      postbackRegLabel: 'Registration Postback (event=reg)',
      postbackFtdLabel: 'Deposit Postback (event=ftd)',
      workerEndpointLabel: 'Local Worker Sync API (Playwright + WebSocket)',
      strictModeLabel: 'Strict Affiliate Postback Verification',
      strictModeDesc:
        'When enabled, only emails confirmed by a Pocket Option partner postback can sign in. All others receive the rejection error.',
    },
    errors: {
      INVALID_EMAIL: 'Please enter a valid email address.',
      PO_AUTH_FAILED: 'Pocket Option rejected email or password.',
      REFERRAL_REQUIRED: 'Please accept trading risk terms.',
      REGISTRATION_REQUIRED: 'Please connect your Pocket Option account first.',
      DEPOSIT_REQUIRED_FOR_REAL: 'Real account is locked without a deposit. Use Demo or verify a deposit.',
      NO_TOKENS_FOR_REAL: 'At least 1 token is required to start a Real account cycle.',
      INSUFFICIENT_BALANCE: 'Insufficient balance for this stake.',
      GENERIC: 'Something went wrong. Please try again.',
    },
    footer: {
      riskDisclaimer:
        'Binary options trading involves high risk of capital loss. Demo mode operates with virtual funds only.',
      copyright: 'VektorAI · AutoTrade & Signals',
    },
  },
};
