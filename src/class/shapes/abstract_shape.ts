import { mod } from "../../helper";
import Vec from "../../vec";

export default abstract class AbstractShape{
    position: Vec;
    mass: number;
    _ang: number;
    color: string;
    id: string = crypto.randomUUID();

    constructor(
        position: Vec, // refers to its center
        mass: number,
        angle: number,
        color: string
    ){
        this.position = position;
        this.mass = mass;
        this._ang = angle;
        this.color = color;
    }

    abstract get com(): Vec;

    abstract get momentOfInertia(): number;


    get ang(): number {
        return this._ang;
    }

    set ang(val: number){
        this._ang = mod(val, Math.PI * 2);
    }
     
}