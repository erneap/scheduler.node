import { Employee } from "../scheduler/employees";
import { Name } from "./name";
import { IPermission, Permission } from "./permission";
import { ISecurityQuestion, SecurityQuestion } from "./question";
import { ResetToken } from "./resettoken";

export interface IUser2
{
    id: string;
    team?: string;
    site?: string;
    emailAddress: string;
    password?: string;
    passwordExpires: Date;
    badAttempts: number;
    name: Name;
    resetToken?: ResetToken;
    additionalEmails?: string[];
    questions?: ISecurityQuestion[];
    permissions?: IPermission[];
    employee?: Employee;
}

export class User2 implements IUser2
{
    public id: string;
    public team?: string;
    public site?: string;
    public emailAddress: string;
    public password?: string;
    public passwordExpires: Date;
    public badAttempts: number;
    public name: Name;
    public resetToken?: ResetToken;
    public additionalEmails?: string[];
    public questions?: ISecurityQuestion[];
    public permissions?: IPermission[];

    constructor(usr?: IUser2) {
        this.id = (usr) ? usr.id : "";
        this.team = (usr && usr.team) ? usr.team : "";
        this.site = (usr && usr.site) ? usr.site : "";
        this.emailAddress = (usr) ? usr.emailAddress : "";
        this.password = (usr && usr.password) ? usr.password : "";
        this.passwordExpires = (usr) ? new Date(usr.passwordExpires) 
            : new Date(9999, 11, 31);
        this.badAttempts = (usr) ? usr.badAttempts : 0;
        this.name = (usr) ? new Name(usr.name) : new Name();
        this.resetToken = (usr && usr.resetToken) ? new ResetToken(usr.resetToken)
            : undefined;
        this.additionalEmails = [];
        if (usr && usr.additionalEmails && usr.additionalEmails.length > 0) {
            usr.additionalEmails.forEach(ae => {
                if (this.additionalEmails !== undefined) {
                    this.additionalEmails.push(ae);
                }
            });
            this.additionalEmails.sort((a,b) => (a < b) ? -1 : 1);
        }
        this.questions = [];
        if (usr && usr.questions && usr.questions.length > 0) {
            usr.questions.forEach(q => {
                if (this.questions !== undefined) {
                    this.questions.push(new SecurityQuestion(q));
                }
            });
            this.questions.sort((a,b) => (a.id < b.id) ? -1 : 1);
        }
        this.permissions = [];
        if (usr && usr.permissions && usr.permissions.length > 0) {
            usr.permissions.forEach(p => {
                if (this.permissions !== undefined) {
                    this.permissions.push(new Permission(p));
                }
            });
        }
    }

    compareTo(other?: User2): number {
        if (other === undefined) return -1;
        return this.name.compareTo(other.name);
    }

    static convertFromUserDB(usr?: IUserDB): User2 | undefined {
        if (usr !== undefined) {
            const user = new User2();
            user.id = usr.id;
            user.team = usr.team;
            user.site = usr.site;
            user.emailAddress = usr.emailAddress;
            user.password = usr.password;
            user.passwordExpires = new Date(usr.passwordExpires);
            user.badAttempts = usr.badAttempts;
            user.name = Name.fromJson(usr.name);
            user.resetToken = ResetToken.fromJson(usr.resetToken)
            user.additionalEmails = [];
            if (usr.additionalEmails !== undefined) {
                user.additionalEmails = JSON.parse(usr.additionalEmails);
            }
            return user;
        }
        return undefined;
    }
}

export interface IUserDB
{
    id: string;
    team?: string;
    site?: string;
    emailAddress: string;
    password?: string;
    passwordExpires: Date;
    badAttempts: number;
    name: string;
    resetToken?: string;
    additionalEmails?: string;
    questions?: string;
    permissions?: string;
    employee?: string;
}