import Circle from "../shapes/circle";
import Vec from "../../vec";
import { clampAbsolute } from "../../helper";

export default class Wheel extends Circle{

    // fixed
    static radius: number = 0.3;
    static mass: number = 5;
    engineLinked: boolean;
    brakeLinked: boolean;

    // bristle
    bristleDisplacement: number = 0;
    bristleForce: number = 0;
    bristleStiffness: number = 1;
    bristleDamping: number = 1

    // wheel
    angVel: number = 0;
    muStatic: number = 1;

    constructor(
        position: Vec,
        engineLinked: boolean,
        brakeLinked: boolean
    ){
        super(
            Wheel.radius,
            position,
            Wheel.mass
        )
        this.engineLinked = engineLinked;
        this.brakeLinked = brakeLinked;
    }

    update(timeStep: number, normalForce: number, engTorq: number, brake: number){
        const maxStaticFrictionForceMag = this.getMaxStaticFrictionForceMag(normalForce);
        const rollDistance = this.rollDistance(timeStep);

        this.updateBristleDisplacement(rollDistance, maxStaticFrictionForceMag);
        this.updateBristleForce();

        this.angVel = 0.1
        this.ang += this.angVel;
    }

    updateBristleDisplacement(rollDistance: number, maxForceMag: number){

        const newBristleDisplacement = this.bristleDisplacement + rollDistance;
        const maxBristleDisplacement = maxForceMag / this.bristleStiffness;

        this.bristleDisplacement = clampAbsolute(newBristleDisplacement, maxBristleDisplacement);
    }

    updateBristleForce(){
        this.bristleForce = this.bristleDisplacement * this.bristleStiffness;

        // will want to incorprate damping and clamping
    }

    getMaxStaticFrictionForceMag(normalForce: number): number{
        return normalForce * this.muStatic;
    }

    rollDistance(timestep: number): number{
        return -1 * this.angVel * this.angVel * timestep;
    }


}