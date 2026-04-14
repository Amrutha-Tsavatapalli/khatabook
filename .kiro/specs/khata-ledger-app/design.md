# Design Document: Khata/Ledger Book Mobile Application

## Overview

The Khata/Ledger Book Mobile Application is a cross-platform mobile solution built for iOS and Android that digitizes traditional paper-based ledger books. The application enables small business owners to track credit/debit transactions, manage customer relationships, calculate balances automatically, send payment reminders, and generate reports.

### Design Philosophy

The design follows an offline-first architecture where all data is stored locally with automatic cloud synchronization when network is available. This ensures the application remains fully functional without internet connectivity, which is critical for users in areas with unreliable network coverage.

### Technology Stack Selection

**Cross-Platform Framework**: React Native
- Rationale: Provides native performance, large ecosystem, platform-specific module support, and code sharing between iOS and Android while allowing platform-specific customizations
- Alternative considered: Flutter (excellent performance but smaller ecosystem for financial/business apps)

**Local Database**: SQLite with SQLCipher for encryption
- Rationale: Mature, reliable, supports complex queries, built-in encryption support, works offline
- Alternative considered: Realm (good but less mature encryption story)

**Backend Services**: Firebase
- Authentication: Firebase Authentication (phone OTP, Google OAuth)
- Cloud Storage: Firebase Cloud Storage (for images, PDFs, backups)
- Real-time Sync: Firestore (for data synchronization across devices)
- Push Notifications: Firebase Cloud Messaging (FCM for Android, APNS via Firebase for iOS)
- Rationale: Integrated ecosystem, handles platform differences, reliable, scalable

**State Management**: Redux Toolkit with Redux Persist
- Rationale: Predictable state management, persistence support, middleware for sync operations

**UI Component Library**: React Native Paper (Material Design) with platform-specific adaptations
- Rationale: Follows Material Design guidelines, customizable for iOS Human Interface Guidelines

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Mobile Application"
        UI[UI Layer - React Native]
        BL[Business Logic Layer - Redux]
        DL[Data Layer - SQLite + SQLCipher]
        PS[Platform Services Layer]
    end
    
    subgraph "Platform-Specific"
        IOS[iOS Native Modules]
        AND[Android Native Modules]
    end
    
    subgraph "Backend Services"
        AUTH[Firebase Authentication]
        FS[Firestore]
        CS[Cloud Storage]
        FCM[Firebase Cloud Messaging]
    end
    
    subgraph "External Integrations"
        WA[WhatsApp]
        SMS[SMS]
        SHARE[Platform Share]
    end
    
    UI --> BL
    BL --> DL
    BL --> PS
    PS --> IOS
    PS --> AND
    PS --> AUTH
    PS --> FS
    PS --> CS
    PS --> FCM
    UI --> WA
    UI --> SMS
    UI --> SHARE
```

### Layered Architecture

**1. UI Layer (Presentation)**
- React Native components
- Screen navigation (React Navigation)
- Platform-specific UI adaptations
- Internationalization (i18n)
- Form validation and user input handling

**2. Business Logic Layer**
- Redux store for state management
- Action creators and reducers
- Middleware for side effects (Redux Thunk)
- Business rules and calculations
- Validation logic

**3. Data Access Layer**
- SQLite database interface
- ORM abstraction (TypeORM or custom)
- Local data CRUD operations
- Query builders
- Migration management

**4. Synchronization Layer**
- Conflict resolution logic
- Queue management for offline operations
- Delta sync algorithms
- Background sync scheduler

**5. Platform Services Layer**
- Authentication service wrapper
- Cloud storage interface
- Push notification handler
- Biometric authentication wrapper
- Camera and file system access
- Contact picker integration

### Offline-First Architecture

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Redux
    participant SQLite
    participant SyncQueue
    participant Firebase
    
    User->>UI: Create Entry
    UI->>Redux: Dispatch Action
    Redux->>SQLite: Save Locally
    SQLite-->>Redux: Success
    Redux->>SyncQueue: Queue Sync
    Redux-->>UI: Update UI
    
    alt Network Available
        SyncQueue->>Firebase: Sync Data
        Firebase-->>SyncQueue: Confirm
        SyncQueue->>SQLite: Mark Synced
    else Network Unavailable
        SyncQueue->>SyncQueue: Retry Later
    end
```

## Components and Interfaces

### Core Components

#### 1. Authentication Module

**Responsibilities**:
- Phone number validation
- OTP generation and verification
- Google OAuth integration
- Session management
- Token refresh

**Interfaces**:
```typescript
interface IAuthService {
  sendOTP(phoneNumber: string): Promise<string>; // Returns verification ID
  verifyOTP(verificationId: string, otp: string): Promise<User>;
  signInWithGoogle(): Promise<User>;
  signOut(): Promise<void>;
  getCurrentUser(): User | null;
  refreshToken(): Promise<string>;
}

interface User {
  uid: string;
  phoneNumber: string;
  email?: string;
  displayName?: string;
  createdAt: Date;
  lastLoginAt: Date;
}
```

#### 2. Customer Management Module

**Responsibilities**:
- CRUD operations for customers
- Customer search and filtering
- Opening balance handling
- Contact integration

**Interfaces**:
```typescript
interface ICustomerService {
  createCustomer(customer: CreateCustomerDTO): Promise<Customer>;
  updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;
  getCustomer(id: string): Promise<Customer>;
  getAllCustomers(): Promise<Customer[]>;
  searchCustomers(query: string): Promise<Customer[]>;
  getCustomerBalance(id: string): Promise<number>;
}

interface Customer {
  id: string;
  userId: string;
  businessId?: string;
  name: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  notes?: string;
  openingBalance: number;
  openingBalanceType: 'credit' | 'debit';
  createdAt: Date;
  updatedAt: Date;
  syncStatus: 'synced' | 'pending' | 'conflict';
  lastSyncedAt?: Date;
}

interface CreateCustomerDTO {
  name: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  notes?: string;
  openingBalance?: number;
  openingBalanceType?: 'credit' | 'debit';
}
```

#### 3. Ledger Entry Module

**Responsibilities**:
- Entry creation, editing, deletion
- Transaction splitting
- Image attachment handling
- Balance calculations
- Entry validation

**Interfaces**:
```typescript
interface ILedgerService {
  createEntry(entry: CreateEntryDTO): Promise<Entry>;
  createSplitTransaction(transaction: CreateSplitTransactionDTO): Promise<SplitTransaction>;
  updateEntry(id: string, updates: Partial<Entry>): Promise<Entry>;
  deleteEntry(id: string): Promise<void>;
  getEntry(id: string): Promise<Entry>;
  getCustomerEntries(customerId: string, filters?: EntryFilters): Promise<Entry[]>;
  getAllEntries(filters?: EntryFilters): Promise<Entry[]>;
  calculateRunningBalance(customerId: string): Promise<number>;
}

interface Entry {
  id: string;
  userId: string;
  businessId?: string;
  customerId: string;
  type: 'credit' | 'debit';
  amount: number;
  date: Date;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer' | 'other';
  notes?: string;
  imageUrl?: string;
  imageLocalPath?: string;
  isGSTTransaction: boolean;
  gstDetails?: GSTDetails;
  parentTransactionId?: string; // For split entries
  createdAt: Date;
  updatedAt: Date;
  syncStatus: 'synced' | 'pending' | 'conflict';
  lastSyncedAt?: Date;
}

interface SplitTransaction {
  id: string;
  userId: string;
  businessId?: string;
  totalAmount: number;
  type: 'credit' | 'debit';
  date: Date;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer' | 'other';
  notes?: string;
  imageUrl?: string;
  splits: SplitEntry[];
  createdAt: Date;
  updatedAt: Date;
}

interface SplitEntry {
  id: string;
  parentTransactionId: string;
  customerId: string;
  amount: number;
  notes?: string;
}

interface CreateEntryDTO {
  customerId: string;
  type: 'credit' | 'debit';
  amount: number;
  date?: Date;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer' | 'other';
  notes?: string;
  imageUri?: string;
  isGSTTransaction?: boolean;
  gstDetails?: GSTDetails;
}

interface CreateSplitTransactionDTO {
  totalAmount: number;
  type: 'credit' | 'debit';
  date?: Date;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer' | 'other';
  notes?: string;
  imageUri?: string;
  splits: Array<{
    customerId: string;
    amount: number;
    notes?: string;
  }>;
}

interface GSTDetails {
  gstNumber: string;
  hsnCode: string;
  taxRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  invoiceNumber: string;
}

interface EntryFilters {
  startDate?: Date;
  endDate?: Date;
  type?: 'credit' | 'debit';
  paymentMethod?: string;
  minAmount?: number;
  maxAmount?: number;
}
```

#### 4. Balance Calculation Module

**Responsibilities**:
- Running balance calculation per customer
- Net balance calculation across all customers
- Total receivables and payables
- Real-time balance updates

**Interfaces**:
```typescript
interface IBalanceService {
  calculateCustomerBalance(customerId: string): Promise<BalanceInfo>;
  calculateAllBalances(): Promise<DashboardBalances>;
  getReceivables(): Promise<number>;
  getPayables(): Promise<number>;
  getNetBalance(): Promise<number>;
  getCustomersWithBalance(type: 'positive' | 'negative' | 'zero'): Promise<CustomerBalance[]>;
}

interface BalanceInfo {
  customerId: string;
  runningBalance: number;
  totalCredit: number;
  totalDebit: number;
  lastTransactionDate?: Date;
}

interface DashboardBalances {
  totalReceivables: number;
  totalPayables: number;
  netBalance: number;
  customerBalances: CustomerBalance[];
}

interface CustomerBalance {
  customerId: string;
  customerName: string;
  balance: number;
  lastTransactionDate?: Date;
}
```

#### 5. Synchronization Module

**Responsibilities**:
- Queue offline operations
- Sync with Firebase when online
- Conflict resolution
- Background sync scheduling

**Interfaces**:
```typescript
interface ISyncService {
  queueOperation(operation: SyncOperation): Promise<void>;
  syncNow(): Promise<SyncResult>;
  enableAutoSync(interval: number): void;
  disableAutoSync(): void;
  getSyncStatus(): SyncStatus;
  resolveConflict(conflictId: string, resolution: ConflictResolution): Promise<void>;
}

interface SyncOperation {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'customer' | 'entry' | 'business' | 'expense';
  entityId: string;
  data: any;
  timestamp: Date;
  retryCount: number;
}

interface SyncResult {
  success: boolean;
  syncedOperations: number;
  failedOperations: number;
  conflicts: Conflict[];
  lastSyncTime: Date;
}

interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  pendingOperations: number;
  lastSyncTime?: Date;
  lastSyncResult?: SyncResult;
}

interface Conflict {
  id: string;
  entity: 'customer' | 'entry';
  entityId: string;
  localVersion: any;
  remoteVersion: any;
  timestamp: Date;
}

type ConflictResolution = 'use_local' | 'use_remote' | 'merge';
```

#### 6. Notification Module

**Responsibilities**:
- Push notification registration
- Local notification scheduling
- Payment due alerts
- Daily summary notifications

**Interfaces**:
```typescript
interface INotificationService {
  requestPermission(): Promise<boolean>;
  registerDevice(token: string): Promise<void>;
  scheduleLocalNotification(notification: LocalNotification): Promise<string>;
  cancelNotification(id: string): Promise<void>;
  scheduleDailySummary(time: string): Promise<void>;
  schedulePaymentDueAlerts(): Promise<void>;
  handleNotificationTap(notification: Notification): void;
}

interface LocalNotification {
  title: string;
  body: string;
  data?: any;
  scheduledTime?: Date;
  repeatInterval?: 'daily' | 'weekly';
}

interface Notification {
  id: string;
  title: string;
  body: string;
  data?: any;
  receivedAt: Date;
}
```

#### 7. Report Generation Module

**Responsibilities**:
- PDF generation for statements and invoices
- Excel export for reports
- Date-wise and monthly reports
- Outstanding reports

**Interfaces**:
```typescript
interface IReportService {
  generateCustomerStatement(customerId: string, dateRange?: DateRange): Promise<string>; // Returns file path
  generateDateWiseReport(dateRange: DateRange): Promise<string>;
  generateMonthlyReport(month: number, year: number): Promise<string>;
  generateOutstandingReport(): Promise<string>;
  generateGSTInvoice(entryId: string): Promise<string>;
  exportToExcel(reportType: ReportType, filters?: any): Promise<string>;
  shareReport(filePath: string, method: 'whatsapp' | 'sms' | 'email' | 'other'): Promise<void>;
}

interface DateRange {
  startDate: Date;
  endDate: Date;
}

type ReportType = 'datewise' | 'monthly' | 'outstanding' | 'expense';
```

#### 8. Security Module

**Responsibilities**:
- PIN management
- Biometric authentication
- Data encryption/decryption
- Session timeout handling

**Interfaces**:
```typescript
interface ISecurityService {
  setPIN(pin: string): Promise<void>;
  verifyPIN(pin: string): Promise<boolean>;
  changePIN(oldPIN: string, newPIN: string): Promise<void>;
  enableBiometric(): Promise<boolean>;
  authenticateWithBiometric(): Promise<boolean>;
  lockApp(): void;
  unlockApp(): Promise<boolean>;
  isAppLocked(): boolean;
  encryptData(data: string): Promise<string>;
  decryptData(encryptedData: string): Promise<string>;
}
```

#### 9. Backup and Restore Module

**Responsibilities**:
- Cloud backup creation
- Data restoration
- Backup scheduling
- Merge conflict handling

**Interfaces**:
```typescript
interface IBackupService {
  createBackup(): Promise<BackupInfo>;
  scheduleAutoBackup(interval: number): void;
  listBackups(): Promise<BackupInfo[]>;
  restoreFromBackup(backupId: string, strategy: 'replace' | 'merge'): Promise<RestoreResult>;
  deleteBackup(backupId: string): Promise<void>;
  getBackupStatus(): BackupStatus;
}

interface BackupInfo {
  id: string;
  userId: string;
  timestamp: Date;
  size: number;
  customerCount: number;
  entryCount: number;
  cloudPath: string;
}

interface RestoreResult {
  success: boolean;
  customersRestored: number;
  entriesRestored: number;
  conflicts: number;
  errors: string[];
}

interface BackupStatus {
  lastBackupTime?: Date;
  nextScheduledBackup?: Date;
  isBackingUp: boolean;
  autoBackupEnabled: boolean;
}
```

#### 10. Communication Module

**Responsibilities**:
- WhatsApp integration
- SMS integration
- Message formatting
- Share functionality

**Interfaces**:
```typescript
interface ICommunicationService {
  sendWhatsAppReminder(customerId: string, message?: string): Promise<boolean>;
  sendSMSReminder(customerId: string, message?: string): Promise<boolean>;
  shareViaWhatsApp(content: ShareContent): Promise<boolean>;
  shareViaSMS(content: ShareContent): Promise<boolean>;
  shareViaEmail(content: ShareContent): Promise<boolean>;
  formatReminderMessage(customer: Customer, balance: number): string;
  formatLedgerSummary(customer: Customer, entries: Entry[]): string;
}

interface ShareContent {
  type: 'text' | 'file';
  text?: string;
  filePath?: string;
  recipient?: string;
}
```

### Platform-Specific Modules

#### iOS Native Modules

```typescript
// iOS-specific implementations
interface IOSBiometricModule {
  isFaceIDAvailable(): Promise<boolean>;
  isTouchIDAvailable(): Promise<boolean>;
  authenticateWithFaceID(): Promise<boolean>;
  authenticateWithTouchID(): Promise<boolean>;
}

interface IOSPushNotificationModule {
  registerForAPNS(): Promise<string>; // Returns device token
  requestPermissions(): Promise<boolean>;
}

interface IOSKeychainModule {
  saveToKeychain(key: string, value: string): Promise<void>;
  getFromKeychain(key: string): Promise<string>;
  deleteFromKeychain(key: string): Promise<void>;
}
```

#### Android Native Modules

```typescript
// Android-specific implementations
interface AndroidBiometricModule {
  isFingerprintAvailable(): Promise<boolean>;
  isFaceUnlockAvailable(): Promise<boolean>;
  authenticateWithFingerprint(): Promise<boolean>;
  authenticateWithFaceUnlock(): Promise<boolean>;
}

interface AndroidPushNotificationModule {
  registerForFCM(): Promise<string>; // Returns FCM token
  requestPermissions(): Promise<boolean>;
}

interface AndroidKeystoreModule {
  saveToKeystore(key: string, value: string): Promise<void>;
  getFromKeystore(key: string): Promise<string>;
  deleteFromKeystore(key: string): Promise<void>;
}
```

## Data Models

### Database Schema (SQLite)

#### Users Table
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  phone_number TEXT UNIQUE NOT NULL,
  email TEXT,
  display_name TEXT,
  business_name TEXT,
  language TEXT DEFAULT 'en',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  last_login_at INTEGER,
  sync_status TEXT DEFAULT 'synced',
  last_synced_at INTEGER
);

CREATE INDEX idx_users_phone ON users(phone_number);
```

#### Businesses Table
```sql
CREATE TABLE businesses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  gst_number TEXT,
  address TEXT,
  phone_number TEXT,
  email TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'synced',
  last_synced_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_businesses_user ON businesses(user_id);
```

#### Customers Table
```sql
CREATE TABLE customers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  business_id TEXT,
  name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT,
  address TEXT,
  gst_number TEXT,
  notes TEXT,
  opening_balance REAL DEFAULT 0,
  opening_balance_type TEXT DEFAULT 'credit',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'synced',
  last_synced_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

CREATE INDEX idx_customers_user ON customers(user_id);
CREATE INDEX idx_customers_business ON customers(business_id);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_customers_phone ON customers(phone_number);
```

#### Entries Table
```sql
CREATE TABLE entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  business_id TEXT,
  customer_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('credit', 'debit')),
  amount REAL NOT NULL CHECK(amount > 0),
  date INTEGER NOT NULL,
  payment_method TEXT DEFAULT 'cash',
  notes TEXT,
  image_url TEXT,
  image_local_path TEXT,
  is_gst_transaction INTEGER DEFAULT 0,
  gst_details TEXT, -- JSON string
  parent_transaction_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'synced',
  last_synced_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_transaction_id) REFERENCES split_transactions(id) ON DELETE CASCADE
);

CREATE INDEX idx_entries_user ON entries(user_id);
CREATE INDEX idx_entries_customer ON entries(customer_id);
CREATE INDEX idx_entries_date ON entries(date);
CREATE INDEX idx_entries_type ON entries(type);
CREATE INDEX idx_entries_parent ON entries(parent_transaction_id);
```

#### Split Transactions Table
```sql
CREATE TABLE split_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  business_id TEXT,
  total_amount REAL NOT NULL CHECK(total_amount > 0),
  type TEXT NOT NULL CHECK(type IN ('credit', 'debit')),
  date INTEGER NOT NULL,
  payment_method TEXT DEFAULT 'cash',
  notes TEXT,
  image_url TEXT,
  image_local_path TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'synced',
  last_synced_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

CREATE INDEX idx_split_transactions_user ON split_transactions(user_id);
CREATE INDEX idx_split_transactions_date ON split_transactions(date);
```

#### Expenses Table
```sql
CREATE TABLE expenses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  business_id TEXT,
  amount REAL NOT NULL CHECK(amount > 0),
  category TEXT NOT NULL,
  date INTEGER NOT NULL,
  notes TEXT,
  image_url TEXT,
  image_local_path TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'synced',
  last_synced_at INTEGER,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
);

CREATE INDEX idx_expenses_user ON expenses(user_id);
CREATE INDEX idx_expenses_business ON expenses(business_id);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_expenses_category ON expenses(category);
```

#### Sync Queue Table
```sql
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  operation_type TEXT NOT NULL CHECK(operation_type IN ('create', 'update', 'delete')),
  entity_type TEXT NOT NULL CHECK(entity_type IN ('customer', 'entry', 'business', 'expense')),
  entity_id TEXT NOT NULL,
  data TEXT NOT NULL, -- JSON string
  timestamp INTEGER NOT NULL,
  retry_count INTEGER DEFAULT 0,
  last_retry_at INTEGER,
  error_message TEXT
);

CREATE INDEX idx_sync_queue_timestamp ON sync_queue(timestamp);
CREATE INDEX idx_sync_queue_entity ON sync_queue(entity_type, entity_id);
```

#### App Settings Table
```sql
CREATE TABLE app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
```

### Firestore Schema (Cloud)

#### Users Collection
```typescript
// Collection: users/{userId}
interface FirestoreUser {
  phoneNumber: string;
  email?: string;
  displayName?: string;
  businessName?: string;
  language: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastLoginAt: Timestamp;
  deviceTokens: string[]; // For push notifications
}
```

#### Businesses Subcollection
```typescript
// Collection: users/{userId}/businesses/{businessId}
interface FirestoreBusiness {
  name: string;
  gstNumber?: string;
  address?: string;
  phoneNumber?: string;
  email?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

#### Customers Subcollection
```typescript
// Collection: users/{userId}/customers/{customerId}
interface FirestoreCustomer {
  businessId?: string;
  name: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  notes?: string;
  openingBalance: number;
  openingBalanceType: 'credit' | 'debit';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deleted: boolean; // Soft delete flag
}
```

#### Entries Subcollection
```typescript
// Collection: users/{userId}/entries/{entryId}
interface FirestoreEntry {
  businessId?: string;
  customerId: string;
  type: 'credit' | 'debit';
  amount: number;
  date: Timestamp;
  paymentMethod: string;
  notes?: string;
  imageUrl?: string;
  isGSTTransaction: boolean;
  gstDetails?: GSTDetails;
  parentTransactionId?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deleted: boolean; // Soft delete flag
}
```

#### Split Transactions Subcollection
```typescript
// Collection: users/{userId}/splitTransactions/{transactionId}
interface FirestoreSplitTransaction {
  businessId?: string;
  totalAmount: number;
  type: 'credit' | 'debit';
  date: Timestamp;
  paymentMethod: string;
  notes?: string;
  imageUrl?: string;
  splits: Array<{
    customerId: string;
    amount: number;
    notes?: string;
  }>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deleted: boolean;
}
```

#### Expenses Subcollection
```typescript
// Collection: users/{userId}/expenses/{expenseId}
interface FirestoreExpense {
  businessId?: string;
  amount: number;
  category: string;
  date: Timestamp;
  notes?: string;
  imageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deleted: boolean;
}
```

### Data Relationships

```mermaid
erDiagram
    USER ||--o{ BUSINESS : owns
    USER ||--o{ CUSTOMER : manages
    USER ||--o{ ENTRY : creates
    USER ||--o{ EXPENSE : records
    BUSINESS ||--o{ CUSTOMER : contains
    BUSINESS ||--o{ ENTRY : contains
    BUSINESS ||--o{ EXPENSE : contains
    CUSTOMER ||--o{ ENTRY : has
    SPLIT_TRANSACTION ||--o{ ENTRY : contains
    
    USER {
        string id PK
        string phoneNumber
        string email
        string displayName
        string businessName
        string language
    }
    
    BUSINESS {
        string id PK
        string userId FK
        string name
        string gstNumber
    }
    
    CUSTOMER {
        string id PK
        string userId FK
        string businessId FK
        string name
        string phoneNumber
        number openingBalance
    }
    
    ENTRY {
        string id PK
        string userId FK
        string businessId FK
        string customerId FK
        string type
        number amount
        date date
        string parentTransactionId FK
    }
    
    SPLIT_TRANSACTION {
        string id PK
        string userId FK
        string businessId FK
        number totalAmount
        string type
        date date
    }
    
    EXPENSE {
        string id PK
        string userId FK
        string businessId FK
        number amount
        string category
        date date
    }
```


## API Design

### Backend API Endpoints

The application uses Firebase services for most backend operations, but custom Cloud Functions are needed for specific operations:

#### Authentication APIs

```typescript
// Firebase Authentication handles most auth operations
// Custom endpoints for OTP via SMS provider

POST /api/auth/send-otp
Request: { phoneNumber: string }
Response: { verificationId: string, expiresAt: number }

POST /api/auth/verify-otp
Request: { verificationId: string, otp: string }
Response: { token: string, user: User }
```

#### Backup APIs

```typescript
// Cloud Functions for backup operations

POST /api/backup/create
Headers: { Authorization: Bearer <token> }
Request: { userId: string }
Response: { backupId: string, timestamp: number, size: number }

GET /api/backup/list
Headers: { Authorization: Bearer <token> }
Response: { backups: BackupInfo[] }

POST /api/backup/restore
Headers: { Authorization: Bearer <token> }
Request: { backupId: string, strategy: 'replace' | 'merge' }
Response: { success: boolean, result: RestoreResult }
```

#### Report Generation APIs

```typescript
// Cloud Functions for server-side PDF generation (optional)

POST /api/reports/statement
Headers: { Authorization: Bearer <token> }
Request: { customerId: string, startDate?: string, endDate?: string }
Response: { pdfUrl: string, expiresAt: number }

POST /api/reports/invoice
Headers: { Authorization: Bearer <token> }
Request: { entryId: string }
Response: { pdfUrl: string, invoiceNumber: string }
```

### Firebase Realtime Listeners

```typescript
// Firestore listeners for real-time sync

// Listen to customer changes
onSnapshot(
  collection(db, `users/${userId}/customers`),
  (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') handleCustomerAdded(change.doc.data());
      if (change.type === 'modified') handleCustomerModified(change.doc.data());
      if (change.type === 'removed') handleCustomerRemoved(change.doc.id);
    });
  }
);

// Listen to entry changes
onSnapshot(
  collection(db, `users/${userId}/entries`),
  (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') handleEntryAdded(change.doc.data());
      if (change.type === 'modified') handleEntryModified(change.doc.data());
      if (change.type === 'removed') handleEntryRemoved(change.doc.id);
    });
  }
);
```

## Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Firebase Auth
    participant SMS Provider
    participant Firestore
    
    User->>App: Enter Phone Number
    App->>Firebase Auth: Request OTP
    Firebase Auth->>SMS Provider: Send OTP
    SMS Provider->>User: SMS with OTP
    User->>App: Enter OTP
    App->>Firebase Auth: Verify OTP
    Firebase Auth-->>App: Auth Token
    App->>Firestore: Fetch User Data
    Firestore-->>App: User Profile
    App->>App: Generate Encryption Key
    App-->>User: Show Dashboard
```

### Data Encryption Strategy

**1. Data at Rest (Local Storage)**
- SQLite database encrypted with SQLCipher
- AES-256 encryption
- Encryption key derived from user authentication token using PBKDF2
- Key stored in platform-specific secure storage (Keychain/Keystore)
- Images encrypted before saving to local file system

**2. Data in Transit**
- All network communication over HTTPS/TLS 1.3
- Firebase SDK handles encryption automatically
- Certificate pinning for API endpoints

**3. Data in Cloud**
- Firestore data encrypted at rest by Google Cloud
- Cloud Storage files encrypted with customer-managed encryption keys
- Access controlled via Firebase Security Rules

### Firebase Security Rules

```javascript
// Firestore Security Rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Subcollections inherit parent permissions
      match /customers/{customerId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /entries/{entryId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /splitTransactions/{transactionId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /expenses/{expenseId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      match /businesses/{businessId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}

// Cloud Storage Security Rules
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### App Lock Implementation

**PIN-based Lock**:
1. User sets 4-digit PIN in settings
2. PIN hashed with bcrypt and stored in secure storage
3. App checks lock status on resume/foreground
4. If locked for >5 minutes, prompt for PIN
5. After 3 failed attempts, lock for 5 minutes
6. Failed attempt counter stored in secure storage

**Biometric Lock**:
1. Check platform biometric availability
2. Register biometric authentication
3. On app resume, trigger biometric prompt
4. Fall back to PIN after 3 failed biometric attempts
5. Biometric settings stored in secure storage

```typescript
// Security implementation pseudocode
class SecurityManager {
  private lockTimeout = 5 * 60 * 1000; // 5 minutes
  private maxAttempts = 3;
  private lockDuration = 5 * 60 * 1000; // 5 minutes
  
  async checkLockStatus(): Promise<boolean> {
    const lastActiveTime = await this.getLastActiveTime();
    const now = Date.now();
    
    if (now - lastActiveTime > this.lockTimeout) {
      return true; // App should be locked
    }
    return false;
  }
  
  async authenticateWithPIN(pin: string): Promise<boolean> {
    const attempts = await this.getFailedAttempts();
    const lockUntil = await this.getLockUntil();
    
    if (lockUntil && Date.now() < lockUntil) {
      throw new Error('App is locked. Try again later.');
    }
    
    const storedHash = await this.getPINHash();
    const isValid = await bcrypt.compare(pin, storedHash);
    
    if (isValid) {
      await this.resetFailedAttempts();
      await this.updateLastActiveTime();
      return true;
    } else {
      const newAttempts = attempts + 1;
      await this.setFailedAttempts(newAttempts);
      
      if (newAttempts >= this.maxAttempts) {
        await this.setLockUntil(Date.now() + this.lockDuration);
      }
      return false;
    }
  }
  
  async authenticateWithBiometric(): Promise<boolean> {
    const isAvailable = await this.isBiometricAvailable();
    if (!isAvailable) return false;
    
    try {
      const result = await this.platformBiometric.authenticate();
      if (result) {
        await this.updateLastActiveTime();
      }
      return result;
    } catch (error) {
      return false;
    }
  }
}
```

## Cloud Backup and Sync Design

### Sync Strategy

**Offline-First with Eventual Consistency**:
1. All operations execute locally first
2. Operations queued for sync when offline
3. Sync queue processed when network available
4. Conflict resolution based on timestamps

### Sync Flow

```mermaid
flowchart TD
    A[User Action] --> B[Update Local DB]
    B --> C[Update Redux State]
    C --> D[Add to Sync Queue]
    D --> E{Network Available?}
    E -->|Yes| F[Sync to Firestore]
    E -->|No| G[Wait for Network]
    F --> H{Sync Success?}
    H -->|Yes| I[Mark as Synced]
    H -->|No| J[Retry with Backoff]
    G --> K[Network Restored]
    K --> F
    I --> L[Remove from Queue]
    J --> M{Max Retries?}
    M -->|No| F
    M -->|Yes| N[Mark as Failed]
```

### Conflict Resolution

**Conflict Detection**:
- Compare local and remote timestamps
- Check for concurrent modifications
- Identify conflicting fields

**Resolution Strategy**:
1. Last-Write-Wins (LWW) for most fields
2. User prompt for critical conflicts
3. Merge strategy for non-conflicting fields

```typescript
class ConflictResolver {
  resolve(local: any, remote: any, entity: string): any {
    // Last-Write-Wins strategy
    if (local.updatedAt > remote.updatedAt) {
      return local;
    } else if (remote.updatedAt > local.updatedAt) {
      return remote;
    }
    
    // Same timestamp - merge non-conflicting fields
    return this.mergeEntities(local, remote, entity);
  }
  
  mergeEntities(local: any, remote: any, entity: string): any {
    switch (entity) {
      case 'customer':
        return this.mergeCustomer(local, remote);
      case 'entry':
        // Entries are immutable - use LWW
        return local.updatedAt >= remote.updatedAt ? local : remote;
      default:
        return local;
    }
  }
  
  mergeCustomer(local: Customer, remote: Customer): Customer {
    // Merge strategy: take latest value for each field
    return {
      ...remote,
      name: local.updatedAt > remote.updatedAt ? local.name : remote.name,
      phoneNumber: local.updatedAt > remote.updatedAt ? local.phoneNumber : remote.phoneNumber,
      notes: this.mergeNotes(local.notes, remote.notes),
      updatedAt: Math.max(local.updatedAt, remote.updatedAt),
    };
  }
}
```

### Backup Schedule

**Automatic Backup**:
- Trigger on significant data changes (every 10 entries)
- Daily backup at 2 AM local time
- On app background (iOS/Android lifecycle)
- Manual backup option in settings

**Backup Contents**:
- Full SQLite database export
- All local images
- App settings and preferences
- Encrypted with user-specific key

### Multi-Device Sync

**Device Registration**:
1. Each device gets unique device ID
2. Device token registered for push notifications
3. Firestore tracks active devices per user

**Sync Coordination**:
1. Firestore listeners on all devices
2. Changes propagate via Firestore real-time updates
3. Local DB updated when remote changes detected
4. Redux state refreshed to update UI

```typescript
class MultiDeviceSync {
  private listeners: Unsubscribe[] = [];
  
  async startSync(userId: string) {
    // Listen to customers
    const customerListener = onSnapshot(
      collection(db, `users/${userId}/customers`),
      (snapshot) => this.handleCustomerChanges(snapshot)
    );
    this.listeners.push(customerListener);
    
    // Listen to entries
    const entryListener = onSnapshot(
      collection(db, `users/${userId}/entries`),
      (snapshot) => this.handleEntryChanges(snapshot)
    );
    this.listeners.push(entryListener);
    
    // Register device for push notifications
    await this.registerDevice(userId);
  }
  
  async handleCustomerChanges(snapshot: QuerySnapshot) {
    for (const change of snapshot.docChanges()) {
      const customer = change.doc.data() as FirestoreCustomer;
      
      switch (change.type) {
        case 'added':
        case 'modified':
          await this.localDB.upsertCustomer(customer);
          this.store.dispatch(updateCustomer(customer));
          break;
        case 'removed':
          await this.localDB.deleteCustomer(change.doc.id);
          this.store.dispatch(removeCustomer(change.doc.id));
          break;
      }
    }
  }
  
  stopSync() {
    this.listeners.forEach(unsubscribe => unsubscribe());
    this.listeners = [];
  }
}
```

## Platform-Specific Implementation Details

### iOS Implementation

**Development Environment**:
- Xcode 14+
- CocoaPods for native dependencies
- Swift for native modules

**Key iOS-Specific Features**:

1. **Biometric Authentication**:
```swift
// iOS Native Module for Face ID / Touch ID
import LocalAuthentication

@objc(BiometricAuth)
class BiometricAuth: NSObject {
  @objc
  func authenticate(_ resolve: @escaping RCTPromiseResolveBlock,
                   reject: @escaping RCTPromiseRejectBlock) {
    let context = LAContext()
    var error: NSError?
    
    if context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) {
      let reason = "Authenticate to access your ledger"
      
      context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, 
                            localizedReason: reason) { success, error in
        DispatchQueue.main.async {
          if success {
            resolve(true)
          } else {
            reject("AUTH_FAILED", error?.localizedDescription, error)
          }
        }
      }
    } else {
      reject("NOT_AVAILABLE", "Biometric authentication not available", error)
    }
  }
}
```

2. **Keychain Storage**:
```swift
// iOS Keychain wrapper
import Security

@objc(KeychainModule)
class KeychainModule: NSObject {
  @objc
  func save(_ key: String, value: String,
           resolve: @escaping RCTPromiseResolveBlock,
           reject: @escaping RCTPromiseRejectBlock) {
    let data = value.data(using: .utf8)!
    
    let query: [String: Any] = [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrAccount as String: key,
      kSecValueData as String: data,
      kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
    ]
    
    SecItemDelete(query as CFDictionary)
    let status = SecItemAdd(query as CFDictionary, nil)
    
    if status == errSecSuccess {
      resolve(true)
    } else {
      reject("KEYCHAIN_ERROR", "Failed to save to keychain", nil)
    }
  }
}
```

3. **Push Notifications**:
```swift
// iOS APNS registration
import UserNotifications

@objc(PushNotifications)
class PushNotifications: NSObject {
  @objc
  func registerForNotifications(_ resolve: @escaping RCTPromiseResolveBlock,
                                reject: @escaping RCTPromiseRejectBlock) {
    UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge]) { granted, error in
      if granted {
        DispatchQueue.main.async {
          UIApplication.shared.registerForRemoteNotifications()
        }
        resolve(true)
      } else {
        reject("PERMISSION_DENIED", "Notification permission denied", error)
      }
    }
  }
}
```

**iOS-Specific Configurations**:
- Info.plist permissions: Camera, Contacts, Face ID, Push Notifications
- Background modes: Background fetch, Remote notifications
- App Transport Security settings for HTTPS
- Universal Links for deep linking

### Android Implementation

**Development Environment**:
- Android Studio
- Gradle for dependencies
- Kotlin for native modules

**Key Android-Specific Features**:

1. **Biometric Authentication**:
```kotlin
// Android Native Module for Fingerprint / Face Unlock
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat

class BiometricAuthModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {
    
    @ReactMethod
    fun authenticate(promise: Promise) {
        val executor = ContextCompat.getMainExecutor(reactApplicationContext)
        val biometricPrompt = BiometricPrompt(
            currentActivity as FragmentActivity,
            executor,
            object : BiometricPrompt.AuthenticationCallback() {
                override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                    promise.resolve(true)
                }
                
                override fun onAuthenticationFailed() {
                    promise.reject("AUTH_FAILED", "Authentication failed")
                }
                
                override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                    promise.reject("AUTH_ERROR", errString.toString())
                }
            }
        )
        
        val promptInfo = BiometricPrompt.PromptInfo.Builder()
            .setTitle("Authenticate")
            .setSubtitle("Authenticate to access your ledger")
            .setNegativeButtonText("Cancel")
            .build()
        
        biometricPrompt.authenticate(promptInfo)
    }
}
```

2. **Keystore Storage**:
```kotlin
// Android Keystore wrapper
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey

class KeystoreModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {
    
    private val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
    
    @ReactMethod
    fun save(key: String, value: String, promise: Promise) {
        try {
            val secretKey = getOrCreateKey(key)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, secretKey)
            
            val encrypted = cipher.doFinal(value.toByteArray())
            val iv = cipher.iv
            
            // Save encrypted data and IV to SharedPreferences
            val prefs = reactApplicationContext.getSharedPreferences("secure_storage", Context.MODE_PRIVATE)
            prefs.edit()
                .putString("${key}_data", Base64.encodeToString(encrypted, Base64.DEFAULT))
                .putString("${key}_iv", Base64.encodeToString(iv, Base64.DEFAULT))
                .apply()
            
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("KEYSTORE_ERROR", e.message)
        }
    }
    
    private fun getOrCreateKey(alias: String): SecretKey {
        if (!keyStore.containsAlias(alias)) {
            val keyGenerator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
            keyGenerator.init(
                KeyGenParameterSpec.Builder(alias,
                    KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                    .setUserAuthenticationRequired(false)
                    .build()
            )
            return keyGenerator.generateKey()
        }
        return keyStore.getKey(alias, null) as SecretKey
    }
}
```

3. **Push Notifications (FCM)**:
```kotlin
// Android FCM registration
import com.google.firebase.messaging.FirebaseMessaging

class PushNotificationsModule(reactContext: ReactApplicationContext) : 
    ReactContextBaseJavaModule(reactContext) {
    
    @ReactMethod
    fun registerForNotifications(promise: Promise) {
        FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
            if (task.isSuccessful) {
                val token = task.result
                promise.resolve(token)
            } else {
                promise.reject("FCM_ERROR", "Failed to get FCM token", task.exception)
            }
        }
    }
}
```

**Android-Specific Configurations**:
- AndroidManifest.xml permissions: Camera, Contacts, Biometric, Internet, Notifications
- Foreground service for background sync
- WorkManager for scheduled backups
- Deep linking with Intent Filters

### Cross-Platform Abstraction Layer

```typescript
// Platform abstraction for biometric auth
class BiometricService {
  async authenticate(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      return await NativeModules.BiometricAuth.authenticate();
    } else {
      return await NativeModules.BiometricAuthModule.authenticate();
    }
  }
  
  async isAvailable(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      return await NativeModules.BiometricAuth.isAvailable();
    } else {
      return await NativeModules.BiometricAuthModule.isAvailable();
    }
  }
}

// Platform abstraction for secure storage
class SecureStorage {
  async save(key: string, value: string): Promise<void> {
    if (Platform.OS === 'ios') {
      await NativeModules.KeychainModule.save(key, value);
    } else {
      await NativeModules.KeystoreModule.save(key, value);
    }
  }
  
  async get(key: string): Promise<string> {
    if (Platform.OS === 'ios') {
      return await NativeModules.KeychainModule.get(key);
    } else {
      return await NativeModules.KeystoreModule.get(key);
    }
  }
}

// Platform abstraction for push notifications
class PushNotificationService {
  async register(): Promise<string> {
    if (Platform.OS === 'ios') {
      await NativeModules.PushNotifications.registerForNotifications();
      // Token received via event listener
      return new Promise((resolve) => {
        DeviceEventEmitter.addListener('onDeviceToken', (token) => resolve(token));
      });
    } else {
      return await NativeModules.PushNotificationsModule.registerForNotifications();
    }
  }
}
```

## Integration Designs

### WhatsApp Integration

**Approach**: Deep linking via URL scheme
- No official WhatsApp API for React Native
- Use `whatsapp://` URL scheme
- Fall back to web.whatsapp.com for desktop

```typescript
class WhatsAppService {
  async sendMessage(phoneNumber: string, message: string): Promise<boolean> {
    const formattedPhone = this.formatPhoneNumber(phoneNumber);
    const encodedMessage = encodeURIComponent(message);
    
    // Try native app first
    const whatsappUrl = `whatsapp://send?phone=${formattedPhone}&text=${encodedMessage}`;
    
    const canOpen = await Linking.canOpenURL(whatsappUrl);
    
    if (canOpen) {
      await Linking.openURL(whatsappUrl);
      return true;
    } else {
      // Fall back to web WhatsApp
      const webUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
      await Linking.openURL(webUrl);
      return true;
    }
  }
  
  async shareFile(phoneNumber: string, filePath: string): Promise<boolean> {
    // Use platform share sheet with WhatsApp as option
    const shareOptions = {
      title: 'Share via WhatsApp',
      url: `file://${filePath}`,
      social: Share.Social.WHATSAPP,
      whatsAppNumber: this.formatPhoneNumber(phoneNumber),
    };
    
    try {
      await Share.shareSingle(shareOptions);
      return true;
    } catch (error) {
      console.error('WhatsApp share failed:', error);
      return false;
    }
  }
  
  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    // Add country code if not present (assuming India +91)
    return cleaned.startsWith('91') ? cleaned : `91${cleaned}`;
  }
}
```

### SMS Integration

**Approach**: Native SMS composer

```typescript
class SMSService {
  async sendSMS(phoneNumber: string, message: string): Promise<boolean> {
    try {
      const isAvailable = await SendSMS.isAvailable();
      
      if (isAvailable) {
        await SendSMS.send({
          body: message,
          recipients: [phoneNumber],
          successTypes: ['sent', 'queued'],
        });
        return true;
      } else {
        throw new Error('SMS not available on this device');
      }
    } catch (error) {
      console.error('SMS send failed:', error);
      return false;
    }
  }
}
```

### Platform Share Integration

```typescript
class ShareService {
  async shareText(text: string): Promise<boolean> {
    try {
      const result = await Share.share({
        message: text,
      });
      
      return result.action === Share.sharedAction;
    } catch (error) {
      console.error('Share failed:', error);
      return false;
    }
  }
  
  async shareFile(filePath: string, mimeType: string): Promise<boolean> {
    try {
      const result = await Share.open({
        url: `file://${filePath}`,
        type: mimeType,
      });
      
      return result.success;
    } catch (error) {
      console.error('File share failed:', error);
      return false;
    }
  }
}
```

### Camera Integration

```typescript
class CameraService {
  async captureImage(): Promise<string | null> {
    try {
      const granted = await this.requestCameraPermission();
      if (!granted) return null;
      
      const result = await launchCamera({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1920,
        maxHeight: 1920,
        saveToPhotos: false,
      });
      
      if (result.didCancel) return null;
      if (result.errorCode) throw new Error(result.errorMessage);
      
      return result.assets[0].uri;
    } catch (error) {
      console.error('Camera capture failed:', error);
      return null;
    }
  }
  
  async pickImage(): Promise<string | null> {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1920,
        maxHeight: 1920,
      });
      
      if (result.didCancel) return null;
      if (result.errorCode) throw new Error(result.errorMessage);
      
      return result.assets[0].uri;
    } catch (error) {
      console.error('Image picker failed:', error);
      return null;
    }
  }
  
  private async requestCameraPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true; // iOS handles via Info.plist
  }
}
```

### Contacts Integration

```typescript
class ContactsService {
  async pickContact(): Promise<Contact | null> {
    try {
      const granted = await this.requestContactsPermission();
      if (!granted) return null;
      
      const contact = await selectContact();
      
      if (!contact) return null;
      
      return {
        name: contact.name,
        phoneNumber: contact.phoneNumbers[0]?.number || '',
        email: contact.emails[0]?.email,
      };
    } catch (error) {
      console.error('Contact picker failed:', error);
      return null;
    }
  }
  
  private async requestContactsPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true; // iOS handles via Info.plist
  }
}
```


## UI/UX Design Considerations

### Design Principles

1. **Simplicity First**: Minimize cognitive load for users who may not be tech-savvy
2. **Offline-First UX**: Clear indicators of sync status, no blocking on network
3. **Quick Actions**: Common operations (add entry, view balance) accessible within 2 taps
4. **Visual Hierarchy**: Clear distinction between money owed (credit) and money received (debit)
5. **Localization**: Full support for RTL languages and cultural number formats

### Screen Hierarchy

```mermaid
graph TD
    A[Splash Screen] --> B{Authenticated?}
    B -->|No| C[Login Screen]
    B -->|Yes| D{App Locked?}
    D -->|Yes| E[Lock Screen]
    D -->|No| F[Dashboard]
    C --> F
    E --> F
    
    F --> G[Customer List]
    F --> H[Add Entry Quick Action]
    F --> I[Reports]
    F --> J[Settings]
    
    G --> K[Customer Detail]
    K --> L[Ledger View]
    L --> M[Entry Detail]
    L --> N[Add Entry]
    L --> O[Edit Entry]
    
    K --> P[Edit Customer]
    K --> Q[Send Reminder]
    K --> R[Share Ledger]
    
    H --> N
    
    I --> S[Date-wise Report]
    I --> T[Monthly Report]
    I --> U[Outstanding Report]
    
    J --> V[Profile]
    J --> W[Security Settings]
    J --> X[Backup Settings]
    J --> Y[Notification Settings]
```

### Key Screens Design

#### 1. Dashboard Screen

**Layout**:
```
┌─────────────────────────────────┐
│  ☰  Khata Book          🔔  ⚙️  │
├─────────────────────────────────┤
│                                 │
│  ┌─────────────┐ ┌────────────┐│
│  │ You'll Get  │ │ You'll Give││
│  │  ₹ 45,000   │ │  ₹ 12,000  ││
│  └─────────────┘ └────────────┘│
│                                 │
│  Net Balance: ₹ 33,000 ↑       │
│                                 │
│  ┌─────────────────────────────┐│
│  │ 🔍 Search customers...      ││
│  └─────────────────────────────┘│
│                                 │
│  Customers (24)    [Filter ▼]  │
│  ┌─────────────────────────────┐│
│  │ Rajesh Kumar      ₹ 5,000 ↑ ││
│  │ 📱 +91 98765 43210          ││
│  ├─────────────────────────────┤│
│  │ Priya Sharma      ₹ 2,500 ↓ ││
│  │ 📱 +91 98765 43211          ││
│  ├─────────────────────────────┤│
│  │ ...                         ││
│  └─────────────────────────────┘│
│                                 │
│                          [+ ]   │
└─────────────────────────────────┘
```

**Features**:
- Summary cards with color coding (green for receivables, red for payables)
- Search bar with real-time filtering
- Customer list with balance indicators
- Floating action button for quick entry
- Pull-to-refresh for sync
- Sync status indicator in header

#### 2. Customer Ledger Screen

**Layout**:
```
┌─────────────────────────────────┐
│  ← Rajesh Kumar          ⋮      │
│  📱 +91 98765 43210             │
├─────────────────────────────────┤
│  Balance: ₹ 5,000 ↑             │
│  Last transaction: 2 days ago   │
│                                 │
│  [💬 WhatsApp] [📱 SMS] [📄 PDF]│
├─────────────────────────────────┤
│  Transactions                   │
│  ┌─────────────────────────────┐│
│  │ 15 Jan 2024        ₹ 2,000  ││
│  │ You gave           Credit ↑ ││
│  │ Payment: UPI               ││
│  │ Balance: ₹ 5,000           ││
│  ├─────────────────────────────┤│
│  │ 10 Jan 2024        ₹ 1,500  ││
│  │ You received       Debit ↓  ││
│  │ Payment: Cash              ││
│  │ Balance: ₹ 3,000           ││
│  ├─────────────────────────────┤│
│  │ ...                         ││
│  └─────────────────────────────┘│
│                                 │
│                          [+ ]   │
└─────────────────────────────────┘
```

**Features**:
- Customer info header with quick actions
- Balance summary with trend indicator
- Chronological transaction list
- Running balance after each entry
- Visual distinction between credit (green) and debit (red)
- Swipe actions for edit/delete
- Floating action button for new entry

#### 3. Add/Edit Entry Screen

**Layout**:
```
┌─────────────────────────────────┐
│  ← New Entry                    │
├─────────────────────────────────┤
│  Customer                       │
│  ┌─────────────────────────────┐│
│  │ Rajesh Kumar            ▼   ││
│  └─────────────────────────────┘│
│                                 │
│  Type                           │
│  ┌──────────┐  ┌──────────┐    │
│  │ You Gave │  │ You Got  │    │
│  │ (Credit) │  │ (Debit)  │    │
│  └──────────┘  └──────────┘    │
│                                 │
│  Amount                         │
│  ┌─────────────────────────────┐│
│  │ ₹ 2,000                     ││
│  └─────────────────────────────┘│
│                                 │
│  Date & Time                    │
│  ┌─────────────────────────────┐│
│  │ 15 Jan 2024, 10:30 AM   📅  ││
│  └─────────────────────────────┘│
│                                 │
│  Payment Method                 │
│  [Cash] [UPI] [Bank] [Other]   │
│                                 │
│  Notes (Optional)               │
│  ┌─────────────────────────────┐│
│  │                             ││
│  └─────────────────────────────┘│
│                                 │
│  Attachment (Optional)          │
│  [📷 Camera] [🖼️ Gallery]       │
│                                 │
│  ☐ Split this transaction       │
│                                 │
│  [Cancel]            [Save]     │
└─────────────────────────────────┘
```

**Features**:
- Customer selection with autocomplete
- Toggle buttons for credit/debit
- Large numeric keypad for amount
- Date/time picker with default to now
- Payment method quick select
- Optional notes and image attachment
- Split transaction option
- Clear save/cancel actions

#### 4. Split Transaction Screen

**Layout**:
```
┌─────────────────────────────────┐
│  ← Split Transaction            │
├─────────────────────────────────┤
│  Total Amount: ₹ 6,000          │
│  Type: You Gave (Credit)        │
│                                 │
│  Split Between:                 │
│  ┌─────────────────────────────┐│
│  │ Rajesh Kumar      ₹ 2,000   ││
│  │ [Edit] [Remove]             ││
│  ├─────────────────────────────┤│
│  │ Priya Sharma      ₹ 2,000   ││
│  │ [Edit] [Remove]             ││
│  ├─────────────────────────────┤│
│  │ Amit Patel        ₹ 2,000   ││
│  │ [Edit] [Remove]             ││
│  └─────────────────────────────┘│
│                                 │
│  Remaining: ₹ 0                 │
│                                 │
│  [+ Add Customer]               │
│  [⚡ Split Equally]             │
│                                 │
│  [Cancel]            [Save]     │
└─────────────────────────────────┘
```

**Features**:
- Total amount display
- List of split entries with amounts
- Remaining amount indicator
- Quick "split equally" action
- Add/remove customers
- Validation before save

### Platform-Specific UI Adaptations

**iOS Adaptations**:
- Use iOS native navigation bar
- SF Symbols for icons
- iOS-style action sheets
- Haptic feedback on interactions
- Swipe gestures following iOS patterns
- iOS-style date/time pickers

**Android Adaptations**:
- Material Design components
- Material icons
- Bottom sheets for actions
- Floating action buttons
- Android-style date/time pickers
- Material ripple effects

### Responsive Design

**Phone Layouts (4-7 inches)**:
- Single column layouts
- Bottom navigation or drawer
- Stacked cards
- Full-width forms

**Tablet Layouts (7-13 inches)**:
- Two-column layouts where appropriate
- Side navigation drawer
- Master-detail views (customer list + ledger)
- Floating panels for forms

### Accessibility

**WCAG 2.1 AA Compliance**:
- Minimum touch target size: 44x44 points
- Color contrast ratio: 4.5:1 for text
- Screen reader support (TalkBack/VoiceOver)
- Keyboard navigation support
- Focus indicators
- Alternative text for images
- Semantic HTML/native components

**Localization Support**:
- i18n library (react-i18next)
- RTL layout support for Arabic/Hebrew
- Number formatting per locale
- Currency formatting per locale
- Date/time formatting per locale

### Color Scheme

**Primary Colors**:
- Primary: #2196F3 (Blue) - Trust, professionalism
- Secondary: #4CAF50 (Green) - Money received, positive balance
- Accent: #FF5722 (Red-Orange) - Money owed, negative balance

**Semantic Colors**:
- Success: #4CAF50 (Green)
- Warning: #FF9800 (Orange)
- Error: #F44336 (Red)
- Info: #2196F3 (Blue)

**Neutral Colors**:
- Background: #FAFAFA (Light gray)
- Surface: #FFFFFF (White)
- Text Primary: #212121 (Dark gray)
- Text Secondary: #757575 (Medium gray)
- Divider: #BDBDBD (Light gray)

### Typography

**Font Family**:
- iOS: SF Pro (system default)
- Android: Roboto (system default)
- Fallback: System default

**Font Sizes**:
- Heading 1: 24sp/pt (Dashboard title)
- Heading 2: 20sp/pt (Section headers)
- Heading 3: 18sp/pt (Card titles)
- Body: 16sp/pt (Regular text)
- Caption: 14sp/pt (Secondary text)
- Small: 12sp/pt (Timestamps, labels)

**Font Weights**:
- Bold: 700 (Headings, amounts)
- Semi-bold: 600 (Subheadings)
- Regular: 400 (Body text)
- Light: 300 (Secondary text)

## Error Handling

### Error Categories

**1. Network Errors**
- No internet connection
- Timeout errors
- Server unavailable
- API rate limiting

**Strategy**:
- Queue operations for later sync
- Show offline indicator
- Allow continued offline usage
- Retry with exponential backoff

**2. Authentication Errors**
- Invalid OTP
- Expired session
- Token refresh failure
- Biometric authentication failure

**Strategy**:
- Clear error messages
- Retry mechanisms
- Fallback to alternative auth methods
- Graceful session expiry handling

**3. Data Validation Errors**
- Invalid input formats
- Missing required fields
- Business rule violations
- Split transaction sum mismatch

**Strategy**:
- Real-time validation feedback
- Clear error messages
- Highlight problematic fields
- Prevent submission until resolved

**4. Storage Errors**
- Database write failures
- Disk space full
- Encryption errors
- File system errors

**Strategy**:
- Graceful degradation
- User notification
- Suggest cleanup actions
- Prevent data loss

**5. Sync Conflicts**
- Concurrent modifications
- Version mismatches
- Deleted entity references

**Strategy**:
- Automatic conflict resolution (LWW)
- User prompt for critical conflicts
- Conflict history tracking
- Manual resolution UI

### Error Handling Implementation

```typescript
class ErrorHandler {
  handle(error: Error, context: ErrorContext): ErrorResponse {
    // Log error for debugging
    this.logError(error, context);
    
    // Categorize error
    const category = this.categorizeError(error);
    
    // Determine user-facing message
    const message = this.getUserMessage(error, category);
    
    // Determine recovery action
    const action = this.getRecoveryAction(error, category);
    
    // Track error for analytics
    this.trackError(error, category, context);
    
    return {
      category,
      message,
      action,
      canRetry: this.canRetry(error),
    };
  }
  
  private categorizeError(error: Error): ErrorCategory {
    if (error instanceof NetworkError) return 'network';
    if (error instanceof AuthError) return 'auth';
    if (error instanceof ValidationError) return 'validation';
    if (error instanceof StorageError) return 'storage';
    if (error instanceof SyncConflictError) return 'conflict';
    return 'unknown';
  }
  
  private getUserMessage(error: Error, category: ErrorCategory): string {
    const messages = {
      network: 'No internet connection. Your changes will sync when online.',
      auth: 'Authentication failed. Please log in again.',
      validation: error.message, // Use specific validation message
      storage: 'Unable to save data. Please check available storage.',
      conflict: 'Data conflict detected. Please review and resolve.',
      unknown: 'Something went wrong. Please try again.',
    };
    
    return messages[category] || messages.unknown;
  }
  
  private getRecoveryAction(error: Error, category: ErrorCategory): RecoveryAction {
    switch (category) {
      case 'network':
        return { type: 'queue', label: 'Will sync later' };
      case 'auth':
        return { type: 'navigate', screen: 'Login', label: 'Log in' };
      case 'validation':
        return { type: 'fix', label: 'Fix errors' };
      case 'storage':
        return { type: 'navigate', screen: 'Settings', label: 'Manage storage' };
      case 'conflict':
        return { type: 'navigate', screen: 'ConflictResolution', label: 'Resolve' };
      default:
        return { type: 'retry', label: 'Try again' };
    }
  }
}
```

### User-Facing Error Messages

**Network Errors**:
- "You're offline. Changes will sync when you're back online."
- "Couldn't connect to server. Please check your internet connection."

**Authentication Errors**:
- "Invalid OTP. Please try again."
- "Your session has expired. Please log in again."
- "Biometric authentication failed. Please use your PIN."

**Validation Errors**:
- "Please enter a valid phone number."
- "Amount must be greater than zero."
- "Split amounts must equal total amount."

**Storage Errors**:
- "Not enough storage space. Please free up some space."
- "Couldn't save data. Please try again."

**Sync Errors**:
- "Sync failed. Will retry automatically."
- "Data conflict detected. Please review changes."

### Logging and Monitoring

**Client-Side Logging**:
```typescript
class Logger {
  private logLevel: LogLevel = 'info';
  
  error(message: string, error: Error, context?: any) {
    const logEntry = {
      level: 'error',
      message,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      context,
      timestamp: new Date().toISOString(),
      userId: this.getCurrentUserId(),
      deviceInfo: this.getDeviceInfo(),
    };
    
    // Log to console in development
    if (__DEV__) {
      console.error(logEntry);
    }
    
    // Send to remote logging service
    this.sendToRemoteLogger(logEntry);
    
    // Store locally for debugging
    this.storeLocalLog(logEntry);
  }
  
  warn(message: string, context?: any) {
    // Similar implementation
  }
  
  info(message: string, context?: any) {
    // Similar implementation
  }
  
  debug(message: string, context?: any) {
    if (this.logLevel === 'debug') {
      // Similar implementation
    }
  }
}
```

**Remote Monitoring**:
- Firebase Crashlytics for crash reporting
- Firebase Analytics for usage tracking
- Custom error tracking dashboard
- Performance monitoring

## Testing Strategy

### Testing Pyramid

```
        /\
       /  \
      / E2E \
     /______\
    /        \
   /Integration\
  /____________\
 /              \
/  Unit Tests    \
/________________\
```

### Unit Testing

**Scope**: Individual functions, components, and modules

**Tools**:
- Jest for test runner
- React Native Testing Library for component testing
- Mock Service Worker (MSW) for API mocking

**Coverage Targets**:
- Business logic: 90%
- Utility functions: 95%
- React components: 80%
- Services: 85%

**Example Unit Tests**:

```typescript
// Balance calculation tests
describe('BalanceService', () => {
  it('should calculate running balance correctly', () => {
    const entries = [
      { type: 'credit', amount: 1000 },
      { type: 'debit', amount: 500 },
      { type: 'credit', amount: 2000 },
    ];
    
    const balance = calculateRunningBalance(entries);
    expect(balance).toBe(2500); // 1000 - 500 + 2000
  });
  
  it('should handle empty entry list', () => {
    const balance = calculateRunningBalance([]);
    expect(balance).toBe(0);
  });
});

// Split transaction validation tests
describe('SplitTransactionValidator', () => {
  it('should validate split amounts equal total', () => {
    const transaction = {
      totalAmount: 6000,
      splits: [
        { customerId: '1', amount: 2000 },
        { customerId: '2', amount: 2000 },
        { customerId: '3', amount: 2000 },
      ],
    };
    
    const result = validateSplitTransaction(transaction);
    expect(result.isValid).toBe(true);
  });
  
  it('should reject when splits dont equal total', () => {
    const transaction = {
      totalAmount: 6000,
      splits: [
        { customerId: '1', amount: 2000 },
        { customerId: '2', amount: 2000 },
      ],
    };
    
    const result = validateSplitTransaction(transaction);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Split amounts must equal total amount');
  });
});
```

### Integration Testing

**Scope**: Interaction between modules, database operations, API calls

**Tools**:
- Jest
- Detox for React Native integration testing
- Firebase Emulator Suite for backend testing

**Test Scenarios**:
- Customer CRUD operations with database
- Entry creation with sync queue
- Offline operation queueing
- Conflict resolution logic
- Authentication flow
- Backup and restore

**Example Integration Tests**:

```typescript
describe('Customer Management Integration', () => {
  beforeEach(async () => {
    await setupTestDatabase();
  });
  
  afterEach(async () => {
    await cleanupTestDatabase();
  });
  
  it('should create customer and sync to cloud', async () => {
    const customer = {
      name: 'Test Customer',
      phoneNumber: '+919876543210',
    };
    
    // Create customer locally
    const created = await customerService.createCustomer(customer);
    expect(created.id).toBeDefined();
    
    // Verify in local database
    const local = await db.getCustomer(created.id);
    expect(local.name).toBe(customer.name);
    expect(local.syncStatus).toBe('pending');
    
    // Trigger sync
    await syncService.syncNow();
    
    // Verify sync status updated
    const synced = await db.getCustomer(created.id);
    expect(synced.syncStatus).toBe('synced');
    
    // Verify in Firestore
    const remote = await firestore
      .collection(`users/${userId}/customers`)
      .doc(created.id)
      .get();
    expect(remote.exists).toBe(true);
    expect(remote.data().name).toBe(customer.name);
  });
});
```

### End-to-End Testing

**Scope**: Complete user workflows across the application

**Tools**:
- Detox for E2E testing
- Appium as alternative
- Firebase Test Lab for device testing

**Test Scenarios**:
- Complete authentication flow
- Add customer and create entries
- View and edit ledger
- Send WhatsApp reminder
- Generate and share statement
- Backup and restore data
- Multi-device sync

**Example E2E Tests**:

```typescript
describe('Complete Ledger Workflow', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });
  
  it('should complete full customer ledger workflow', async () => {
    // Login
    await element(by.id('phone-input')).typeText('9876543210');
    await element(by.id('send-otp-button')).tap();
    await element(by.id('otp-input')).typeText('123456');
    await element(by.id('verify-button')).tap();
    
    // Wait for dashboard
    await waitFor(element(by.id('dashboard')))
      .toBeVisible()
      .withTimeout(5000);
    
    // Add customer
    await element(by.id('add-customer-fab')).tap();
    await element(by.id('customer-name-input')).typeText('Test Customer');
    await element(by.id('customer-phone-input')).typeText('9876543210');
    await element(by.id('save-customer-button')).tap();
    
    // Verify customer appears in list
    await expect(element(by.text('Test Customer'))).toBeVisible();
    
    // Open customer ledger
    await element(by.text('Test Customer')).tap();
    
    // Add entry
    await element(by.id('add-entry-fab')).tap();
    await element(by.id('credit-button')).tap();
    await element(by.id('amount-input')).typeText('5000');
    await element(by.id('save-entry-button')).tap();
    
    // Verify entry appears
    await expect(element(by.text('₹ 5,000'))).toBeVisible();
    await expect(element(by.text('Balance: ₹ 5,000'))).toBeVisible();
  });
});
```

### Performance Testing

**Metrics**:
- App launch time: < 2 seconds
- Screen transition time: < 300ms
- Database query time: < 100ms
- Sync operation time: < 5 seconds for 1000 entries
- Memory usage: < 150MB
- Battery drain: < 5% per hour of active use

**Tools**:
- React Native Performance Monitor
- Flipper for debugging
- Firebase Performance Monitoring
- Custom performance tracking

### Security Testing

**Test Areas**:
- Data encryption at rest
- Secure storage of credentials
- PIN/biometric authentication
- Network security (TLS)
- Input validation
- SQL injection prevention
- XSS prevention

**Tools**:
- OWASP Mobile Security Testing Guide
- Static analysis tools (ESLint security plugins)
- Penetration testing

### Device Testing Matrix

**iOS Devices**:
- iPhone SE (4.7") - iOS 13
- iPhone 12 (6.1") - iOS 14
- iPhone 14 Pro (6.1") - iOS 16
- iPad Air (10.9") - iOS 15

**Android Devices**:
- Samsung Galaxy A series (5.5") - Android 8
- Google Pixel 5 (6.0") - Android 11
- Samsung Galaxy S21 (6.2") - Android 12
- Samsung Galaxy Tab (10.4") - Android 11

**Testing Approach**:
- Physical devices for critical paths
- Emulators/simulators for broader coverage
- Firebase Test Lab for automated testing across devices

