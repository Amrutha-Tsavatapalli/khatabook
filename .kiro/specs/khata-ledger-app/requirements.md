# Requirements Document

## Introduction

The Khata/Ledger Book Mobile Application is a cross-platform digital solution for small business owners, shopkeepers, and individuals to manage credit and debit transactions with their customers. The application is built for both iOS and Android platforms, replacing traditional paper-based ledger books (khata) with a mobile-first digital platform that tracks money given and received, calculates balances automatically, sends payment reminders, and generates reports. The system supports multi-language interfaces, cloud backup, and WhatsApp integration for seamless communication with customers. The application provides a consistent user experience across both platforms while leveraging platform-specific features for authentication and notifications.

## Glossary

- **Khata_App**: The cross-platform mobile application system being developed for iOS and Android
- **User**: The business owner or individual using the application to track transactions
- **Customer**: A party with whom the User conducts credit/debit transactions
- **Entry**: A single transaction record containing amount, type (credit/debit), date, and optional metadata
- **Credit_Entry**: Money given by the User to the Customer (User will receive this back)
- **Debit_Entry**: Money received by the User from the Customer (User gave this)
- **Ledger**: The complete transaction history for a specific Customer
- **Running_Balance**: The cumulative balance calculated from all entries for a Customer
- **Net_Balance**: The overall balance across all Customers (Total Credit - Total Debit)
- **Transaction_Split**: A division of a single Entry amount across multiple Customers
- **Split_Entry**: An individual portion of a Transaction_Split assigned to a specific Customer
- **Parent_Transaction**: The original Entry that has been split across multiple Customers
- **OTP**: One-Time Password sent via SMS for authentication
- **Statement**: A formatted report of transactions for a specific Customer or date range
- **Cloud_Backup**: Remote storage of application data for recovery and sync
- **Multi_Device_Sync**: Synchronization of data across multiple devices for the same User
- **iOS_Platform**: Apple mobile operating system (iOS 13.0 and above)
- **Android_Platform**: Google mobile operating system (Android 8.0 API level 26 and above)
- **Platform_Biometric**: Native biometric authentication (Face ID, Touch ID on iOS; Fingerprint, Face Unlock on Android)
- **Platform_Push**: Native push notification service (Apple Push Notifications on iOS; Firebase Cloud Messaging on Android)

## Requirements

### Requirement 0: Cross-Platform Compatibility

**User Story:** As a User, I want the application to work seamlessly on both iOS and Android devices, so that I can use the same application regardless of my mobile platform choice.

#### Acceptance Criteria

1. THE Khata_App SHALL support iOS_Platform devices running iOS 13.0 and above
2. THE Khata_App SHALL support Android_Platform devices running Android 8.0 (API level 26) and above
3. THE Khata_App SHALL provide consistent user interface and user experience across both iOS_Platform and Android_Platform
4. THE Khata_App SHALL adapt layouts responsively for phone screen sizes from 4 inches to 7 inches
5. THE Khata_App SHALL adapt layouts responsively for tablet screen sizes from 7 inches to 13 inches
6. WHEN running on iOS_Platform, THE Khata_App SHALL integrate with Face ID for biometric authentication where available
7. WHEN running on iOS_Platform, THE Khata_App SHALL integrate with Touch ID for biometric authentication where available
8. WHEN running on Android_Platform, THE Khata_App SHALL integrate with Fingerprint authentication where available
9. WHEN running on Android_Platform, THE Khata_App SHALL integrate with Face Unlock authentication where available
10. WHEN running on iOS_Platform, THE Khata_App SHALL use Apple Push Notifications for Platform_Push delivery
11. WHEN running on Android_Platform, THE Khata_App SHALL use Firebase Cloud Messaging for Platform_Push delivery
12. THE Khata_App SHALL integrate with native platform share sheets for sharing Statements and Ledger information
13. THE Khata_App SHALL integrate with native platform camera APIs for capturing bill images
14. THE Khata_App SHALL integrate with native platform contacts for selecting Customer phone numbers
15. THE Khata_App SHALL store data locally using platform-appropriate secure storage (Keychain on iOS_Platform, Keystore on Android_Platform)
16. THE Khata_App SHALL function in offline mode with full read and write capabilities on both platforms
17. WHEN network connectivity is restored, THE Khata_App SHALL synchronize offline changes to Cloud_Backup within 60 seconds
18. THE Khata_App SHALL follow iOS Human Interface Guidelines when running on iOS_Platform
19. THE Khata_App SHALL follow Material Design Guidelines when running on Android_Platform
20. THE Khata_App SHALL maintain feature parity between iOS_Platform and Android_Platform versions

### Requirement 1: User Authentication

**User Story:** As a User, I want to authenticate securely using my mobile number, so that I can access my ledger data from any device.

#### Acceptance Criteria

1. WHEN a User enters a valid mobile number, THE Khata_App SHALL send an OTP to that mobile number within 5 seconds
2. WHEN a User enters the correct OTP within 5 minutes, THE Khata_App SHALL authenticate the User and grant access to the application
3. WHEN a User enters an incorrect OTP, THE Khata_App SHALL display an error message and allow retry up to 3 attempts
4. WHERE Google_Login is enabled, WHEN a User selects Google login, THE Khata_App SHALL authenticate using Google OAuth2
5. WHEN an authenticated User selects logout, THE Khata_App SHALL terminate the session and return to the login screen
6. THE Khata_App SHALL maintain the User session until explicit logout or 30 days of inactivity

### Requirement 2: User Profile Management

**User Story:** As a User, I want to manage my profile information, so that I can personalize my business identity and language preferences.

#### Acceptance Criteria

1. WHEN a User accesses the profile screen, THE Khata_App SHALL display the User name, business name, mobile number, and selected language
2. WHEN a User updates profile information, THE Khata_App SHALL save the changes and display a confirmation message within 2 seconds
3. THE Khata_App SHALL support language selection from a list including English, Hindi, Telugu, and Tamil
4. WHEN a User changes the language setting, THE Khata_App SHALL update all UI text to the selected language immediately

### Requirement 3: Customer Management

**User Story:** As a User, I want to add and manage customer information, so that I can track transactions for each customer separately.

#### Acceptance Criteria

1. WHEN a User adds a new Customer, THE Khata_App SHALL require a name and phone number
2. WHEN a User adds a new Customer with an opening balance, THE Khata_App SHALL create an initial Entry with the specified amount and type
3. WHEN a User edits Customer information, THE Khata_App SHALL update the Customer record and preserve all associated Entries
4. WHEN a User deletes a Customer, THE Khata_App SHALL prompt for confirmation before removing the Customer and all associated Entries
5. THE Khata_App SHALL allow Users to add optional notes to each Customer record
6. WHEN a User searches for a Customer, THE Khata_App SHALL filter the Customer list by matching name or phone number within 500ms
7. THE Khata_App SHALL display the Customer list with each Customer name, phone number, and current Running_Balance

### Requirement 4: Ledger Entry Creation

**User Story:** As a User, I want to record credit and debit transactions, so that I can maintain an accurate ledger for each customer.

#### Acceptance Criteria

1. WHEN a User creates a Credit_Entry, THE Khata_App SHALL record the amount, date, time, and associate it with the selected Customer
2. WHEN a User creates a Debit_Entry, THE Khata_App SHALL record the amount, date, time, and associate it with the selected Customer
3. THE Khata_App SHALL allow Users to attach an optional image (bill or photo) to each Entry with maximum size of 10MB
4. THE Khata_App SHALL allow Users to specify payment method (Cash, UPI, Bank Transfer, or Other) for each Entry
5. THE Khata_App SHALL allow Users to add optional notes to each Entry with maximum length of 500 characters
6. WHEN a User creates an Entry, THE Khata_App SHALL automatically set the date and time to the current timestamp unless manually specified
7. THE Khata_App SHALL allow Users to specify a custom date and time for an Entry within the past 5 years

### Requirement 5: Ledger Entry Management

**User Story:** As a User, I want to view, edit, and delete ledger entries, so that I can correct mistakes and maintain accurate records.

#### Acceptance Criteria

1. WHEN a User views a Customer Ledger, THE Khata_App SHALL display all Entries in reverse chronological order with amount, type, date, and notes
2. WHEN a User edits an Entry, THE Khata_App SHALL update the Entry and recalculate the Running_Balance for that Customer
3. WHEN a User deletes an Entry, THE Khata_App SHALL prompt for confirmation before removing the Entry and recalculating the Running_Balance
4. WHEN a User taps on an Entry, THE Khata_App SHALL display full Entry details including attached image, payment method, and notes
5. THE Khata_App SHALL display the Running_Balance after each Entry in the Ledger view

### Requirement 5A: Transaction Split by Person

**User Story:** As a User, I want to split a single transaction amount across multiple customers, so that I can record shared expenses or payments in one operation and automatically update each customer's ledger.

#### Acceptance Criteria

1. WHEN a User creates an Entry, THE Khata_App SHALL provide an option to enable Transaction_Split
2. WHEN Transaction_Split is enabled, THE Khata_App SHALL display a section to add Split_Entries with Customer selection, amount, and optional notes
3. WHEN a User adds a Split_Entry, THE Khata_App SHALL allow selection from existing Customers or creation of a new Customer
4. THE Khata_App SHALL allow Users to add multiple Split_Entries to a single Parent_Transaction
5. WHEN a User saves a Parent_Transaction with Transaction_Split, THE Khata_App SHALL validate that the sum of all Split_Entry amounts equals the Parent_Transaction amount
6. IF the sum of Split_Entry amounts does not equal the Parent_Transaction amount, THEN THE Khata_App SHALL display an error message and prevent saving
7. WHEN a User saves a valid Parent_Transaction with Transaction_Split, THE Khata_App SHALL create individual Entries in each associated Customer Ledger with the corresponding Split_Entry amount
8. WHEN a User views a Split_Entry in a Customer Ledger, THE Khata_App SHALL display an indicator showing it is part of a Parent_Transaction with the original total amount
9. WHEN a User selects the equal split option, THE Khata_App SHALL automatically divide the Parent_Transaction amount equally among all Split_Entries
10. THE Khata_App SHALL allow Users to remove a Split_Entry before saving the Parent_Transaction
11. WHEN a User edits a Parent_Transaction with Transaction_Split, THE Khata_App SHALL update all associated Split_Entries and recalculate Running_Balance for all affected Customers
12. WHEN a User deletes a Parent_Transaction with Transaction_Split, THE Khata_App SHALL remove all associated Split_Entries from all Customer Ledgers and recalculate Running_Balance for all affected Customers
13. THE Khata_App SHALL require at least one Split_Entry when Transaction_Split is enabled
14. THE Khata_App SHALL require each Split_Entry amount to be greater than zero

### Requirement 6: Balance Calculation

**User Story:** As a User, I want automatic balance calculations, so that I can quickly understand my financial position with each customer and overall.

#### Acceptance Criteria

1. WHEN a User views a Customer Ledger, THE Khata_App SHALL calculate and display the Running_Balance as the sum of all Credit_Entries minus all Debit_Entries for that Customer
2. WHEN a User views the Dashboard, THE Khata_App SHALL calculate and display the total amount the User will receive across all Customers with positive Running_Balance
3. WHEN a User views the Dashboard, THE Khata_App SHALL calculate and display the total amount the User should give across all Customers with negative Running_Balance
4. WHEN a User views the Dashboard, THE Khata_App SHALL calculate and display the Net_Balance as the sum of all Running_Balances across all Customers
5. WHEN an Entry is added, edited, or deleted, THE Khata_App SHALL recalculate all affected balances within 1 second

### Requirement 7: Payment Reminder via WhatsApp

**User Story:** As a User, I want to send payment reminders via WhatsApp, so that I can request payment from customers conveniently.

#### Acceptance Criteria

1. WHEN a User selects a Customer with positive Running_Balance and chooses WhatsApp reminder, THE Khata_App SHALL open WhatsApp with a pre-filled message containing the Customer name and outstanding amount
2. THE Khata_App SHALL allow Users to customize the reminder message before sending
3. WHERE the Customer phone number is not registered on WhatsApp, THE Khata_App SHALL display an error message indicating WhatsApp is not available for that number

### Requirement 8: Payment Reminder via SMS

**User Story:** As a User, I want to send payment reminders via SMS, so that I can reach customers who don't use WhatsApp.

#### Acceptance Criteria

1. WHEN a User selects a Customer with positive Running_Balance and chooses SMS reminder, THE Khata_App SHALL open the device SMS application with a pre-filled message containing the Customer name and outstanding amount
2. THE Khata_App SHALL allow Users to customize the reminder message before sending
3. THE Khata_App SHALL use the Customer phone number as the SMS recipient

### Requirement 9: WhatsApp Ledger Sharing

**User Story:** As a User, I want to share ledger information via WhatsApp, so that I can provide customers with their transaction history.

#### Acceptance Criteria

1. WHEN a User selects a Customer and chooses to share the Ledger via WhatsApp, THE Khata_App SHALL generate a formatted text summary of all Entries for that Customer
2. WHEN a User selects a Customer and chooses to share a Statement via WhatsApp, THE Khata_App SHALL generate a PDF Statement and share it through WhatsApp
3. WHEN a User selects a specific Entry and chooses to share via WhatsApp, THE Khata_App SHALL format the Entry details and open WhatsApp with the pre-filled message

### Requirement 10: Customer Statement Generation

**User Story:** As a User, I want to generate customer statements, so that I can provide formal transaction records to customers.

#### Acceptance Criteria

1. WHEN a User requests a Statement for a Customer, THE Khata_App SHALL generate a PDF document containing all Entries for that Customer with date, type, amount, and Running_Balance
2. THE Khata_App SHALL include the User business name, Customer name, and statement generation date in the PDF header
3. THE Khata_App SHALL include the final Running_Balance and total Credit and Debit amounts in the PDF footer
4. WHEN a User requests a Statement for a specific date range, THE Khata_App SHALL include only Entries within that date range

### Requirement 11: Report Generation

**User Story:** As a User, I want to generate various reports, so that I can analyze my business transactions and outstanding amounts.

#### Acceptance Criteria

1. WHEN a User requests a date-wise report, THE Khata_App SHALL generate a report showing all Entries grouped by date with daily totals
2. WHEN a User requests a monthly report, THE Khata_App SHALL generate a report showing all Entries grouped by month with monthly totals
3. WHEN a User requests a total outstanding report, THE Khata_App SHALL generate a report listing all Customers with positive Running_Balance and the total amount to be received
4. THE Khata_App SHALL allow Users to export any report as a PDF file
5. THE Khata_App SHALL allow Users to export any report as an Excel file

### Requirement 12: Cloud Backup

**User Story:** As a User, I want automatic cloud backup of my data, so that I don't lose my ledger information if my device is lost or damaged.

#### Acceptance Criteria

1. WHEN a User enables Cloud_Backup, THE Khata_App SHALL upload all Customer and Entry data to cloud storage within 5 minutes
2. WHEN an Entry is added, edited, or deleted, THE Khata_App SHALL synchronize the changes to Cloud_Backup within 30 seconds if network is available
3. IF network is unavailable, THEN THE Khata_App SHALL queue the changes and synchronize when network becomes available
4. THE Khata_App SHALL perform automatic Cloud_Backup at least once every 24 hours when network is available
5. WHERE Google_Drive_Backup is enabled, THE Khata_App SHALL store backup files in the User Google Drive account

### Requirement 13: Data Restoration

**User Story:** As a User, I want to restore my data from cloud backup, so that I can recover my ledger after device change or data loss.

#### Acceptance Criteria

1. WHEN a User selects restore from Cloud_Backup, THE Khata_App SHALL download all Customer and Entry data from cloud storage
2. WHEN restoration is complete, THE Khata_App SHALL display a confirmation message with the number of Customers and Entries restored
3. IF local data exists, THEN THE Khata_App SHALL prompt the User to choose between replacing local data or merging with cloud data
4. WHEN merging data, THE Khata_App SHALL avoid creating duplicate Entries based on timestamp and amount matching

### Requirement 14: Multi-Device Synchronization

**User Story:** As a User, I want my data synchronized across multiple devices, so that I can access and update my ledger from any device.

#### Acceptance Criteria

1. WHEN a User logs in on a new device, THE Khata_App SHALL download all data from Cloud_Backup and synchronize with the device
2. WHEN an Entry is created on one device, THE Khata_App SHALL synchronize the Entry to all other logged-in devices within 60 seconds
3. IF conflicting changes occur on multiple devices, THEN THE Khata_App SHALL use the most recent timestamp to resolve conflicts
4. THE Khata_App SHALL display a sync status indicator showing last successful synchronization time

### Requirement 15: Dashboard Display

**User Story:** As a User, I want a comprehensive dashboard, so that I can quickly see my overall financial position and recent activity.

#### Acceptance Criteria

1. WHEN a User opens the Khata_App, THE Khata_App SHALL display the Dashboard as the home screen
2. THE Khata_App SHALL display on the Dashboard the total amount the User will receive from all Customers
3. THE Khata_App SHALL display on the Dashboard the total amount the User should give to all Customers
4. THE Khata_App SHALL display on the Dashboard the Net_Balance across all Customers
5. THE Khata_App SHALL display on the Dashboard a list of all Customers with their current Running_Balance
6. THE Khata_App SHALL display on the Dashboard the 10 most recent Entries across all Customers
7. WHEN Dashboard data changes, THE Khata_App SHALL refresh the display within 2 seconds

### Requirement 16: Search and Filter

**User Story:** As a User, I want to search and filter customers and transactions, so that I can quickly find specific information.

#### Acceptance Criteria

1. WHEN a User enters text in the Customer search field, THE Khata_App SHALL filter the Customer list to show only Customers whose name or phone number contains the search text
2. WHEN a User applies a date filter, THE Khata_App SHALL display only Entries within the specified date range
3. WHEN a User applies a pending filter, THE Khata_App SHALL display only Customers with positive Running_Balance
4. WHEN a User applies a paid filter, THE Khata_App SHALL display only Customers with zero or negative Running_Balance
5. THE Khata_App SHALL allow Users to combine multiple filters simultaneously

### Requirement 17: Payment Due Notifications

**User Story:** As a User, I want to receive notifications about pending payments, so that I can follow up with customers proactively.

#### Acceptance Criteria

1. WHERE due alerts are enabled, WHEN a Customer has a positive Running_Balance for more than 7 days, THE Khata_App SHALL send a Platform_Push notification to the User
2. WHERE daily summary is enabled, THE Khata_App SHALL send a Platform_Push notification at 9:00 PM local time with the day total Credit and Debit amounts
3. THE Khata_App SHALL allow Users to enable or disable each notification type independently
4. WHEN a User taps on a Platform_Push notification, THE Khata_App SHALL navigate to the relevant screen (Customer Ledger or Dashboard)
5. WHEN running on iOS_Platform, THE Khata_App SHALL deliver notifications using Apple Push Notifications
6. WHEN running on Android_Platform, THE Khata_App SHALL deliver notifications using Firebase Cloud Messaging

### Requirement 18: Application Security with PIN

**User Story:** As a User, I want to secure my application with a PIN, so that unauthorized persons cannot access my financial data.

#### Acceptance Criteria

1. WHERE app lock is enabled, WHEN the Khata_App is opened or resumed after 5 minutes of inactivity, THE Khata_App SHALL prompt the User to enter a 4-digit PIN
2. WHEN a User enters the correct PIN, THE Khata_App SHALL unlock and display the Dashboard
3. WHEN a User enters an incorrect PIN 3 times consecutively, THE Khata_App SHALL lock for 5 minutes before allowing retry
4. THE Khata_App SHALL allow Users to set or change the PIN from the settings screen
5. THE Khata_App SHALL require the current PIN before allowing PIN change

### Requirement 19: Application Security with Biometric

**User Story:** As a User, I want to secure my application with fingerprint or face recognition, so that I can access my data quickly and securely.

#### Acceptance Criteria

1. WHERE biometric lock is enabled and the device supports Platform_Biometric, WHEN the Khata_App is opened or resumed after 5 minutes of inactivity, THE Khata_App SHALL prompt the User for Platform_Biometric authentication
2. WHEN Platform_Biometric authentication succeeds, THE Khata_App SHALL unlock and display the Dashboard
3. IF Platform_Biometric authentication fails 3 times, THEN THE Khata_App SHALL fall back to PIN authentication
4. WHERE the device does not support Platform_Biometric, THE Khata_App SHALL disable the biometric lock option in settings
5. WHEN running on iOS_Platform, THE Khata_App SHALL use Face ID or Touch ID as Platform_Biometric based on device capability
6. WHEN running on Android_Platform, THE Khata_App SHALL use Fingerprint or Face Unlock as Platform_Biometric based on device capability

### Requirement 20: Data Encryption

**User Story:** As a User, I want my data encrypted, so that my financial information remains confidential even if my device is compromised.

#### Acceptance Criteria

1. THE Khata_App SHALL encrypt all Customer and Entry data stored locally on the device using AES-256 encryption
2. THE Khata_App SHALL encrypt all data transmitted to Cloud_Backup using TLS 1.2 or higher
3. THE Khata_App SHALL derive encryption keys from the User authentication credentials
4. WHEN a User logs out, THE Khata_App SHALL clear all encryption keys from device memory

### Requirement 21: Multiple Business Management

**User Story:** As a User with multiple businesses, I want to manage separate ledgers for each business, so that I can keep financial records isolated.

#### Acceptance Criteria

1. WHERE multiple businesses feature is enabled, THE Khata_App SHALL allow Users to create multiple business profiles
2. WHEN a User switches between businesses, THE Khata_App SHALL display only Customers and Entries associated with the selected business
3. THE Khata_App SHALL allow Users to assign a name and optional GST number to each business
4. THE Khata_App SHALL maintain separate Cloud_Backup for each business

### Requirement 22: GST Invoice Generation

**User Story:** As a User, I want to generate GST-compliant invoices, so that I can provide formal billing documents to customers.

#### Acceptance Criteria

1. WHERE GST feature is enabled, WHEN a User creates an Entry, THE Khata_App SHALL allow the User to mark it as a GST transaction
2. WHEN a User generates an invoice for a GST transaction, THE Khata_App SHALL include the business GST number, Customer GST number (if available), HSN code, tax rate, and calculated tax amount
3. THE Khata_App SHALL generate a unique sequential invoice number for each GST invoice
4. THE Khata_App SHALL allow Users to export GST invoices as PDF files

### Requirement 23: Expense Tracking

**User Story:** As a User, I want to track business expenses, so that I can monitor my overall business profitability.

#### Acceptance Criteria

1. WHERE expense tracking is enabled, THE Khata_App SHALL allow Users to record expense entries with amount, category, date, and notes
2. WHEN a User views the Dashboard, THE Khata_App SHALL display total expenses for the current month
3. THE Khata_App SHALL allow Users to categorize expenses (Rent, Utilities, Supplies, Salary, Other)
4. THE Khata_App SHALL include expense data in monthly reports

## MVP Priority Requirements

The following requirements constitute the Minimum Viable Product and should be implemented first:

1. **Requirement 0**: Cross-Platform Compatibility (Core platform support for iOS and Android)
2. **Requirement 1**: User Authentication (OTP-based login only)
3. **Requirement 3**: Customer Management (Add, edit, delete, search customers)
4. **Requirement 4**: Ledger Entry Creation (Credit and Debit entries with basic fields)
5. **Requirement 5**: Ledger Entry Management (View, edit, delete entries)
6. **Requirement 6**: Balance Calculation (All balance calculations)
7. **Requirement 15**: Dashboard Display (Basic dashboard with totals and customer list)

## Future Enhancements (Post-MVP)

All other requirements including WhatsApp integration, reports, backup, notifications, security features, and advanced business features should be implemented after MVP validation.
