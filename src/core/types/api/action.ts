export type ActionScopeType = 'Global' | 'Series' | 'Episode' | 'Video' | 'Group';

export type ActionInfoType = {
  ID: string;
  Name: string;
  Description: string | null;
  Category: string;
  CategoryName: string;
  IsPrimaryAction: boolean;
  Scope: ActionScopeType;
  RequiresConfirmation: boolean;
  ConfirmationMessage: string | null;
  HasParameters: boolean;
};
