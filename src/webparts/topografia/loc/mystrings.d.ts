declare interface ITopografiaWebPartStrings {
    PropertyPaneDescription: string;
    BasicGroupName: string;
    DescriptionFieldLabel: string;
    SendEmailURL: string;
    SendEmailKey: string;
    AppLocalEnvironmentSharePoint: string;
    AppLocalEnvironmentTeams: string;
    AppLocalEnvironmentOffice: string;
    AppLocalEnvironmentOutlook: string;
    AppSharePointEnvironment: string;
    AppTeamsTabEnvironment: string;
    AppOfficeEnvironment: string;
    AppOutlookEnvironment: string;
    UnknownEnvironment: string;
}

declare module 'TopografiaWebPartStrings' {
    const strings: ITopografiaWebPartStrings;
    export = strings;
}
