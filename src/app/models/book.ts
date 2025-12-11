import { Author } from "./author";

export class Book{
    public id:string = "";
    public title:string = "";
    public pages:number|null = null;
    public isbn:string = "";
    public short_description:string = "";
    public authors:Author[]= [];
}