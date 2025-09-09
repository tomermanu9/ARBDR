namespace RSM;



context T {
    @cds.persistence.exists
    entity JSADT {
        key JSAID : Integer @generated.Identity;
        IDATE : Date; 
        TPACT : String(100);
        JSANM : String(100);
        LOCAT : String(100);
        RKREG : String(100);
        CMJSA : String(2);
        JSANO : String(100);
        ISAVE : Integer;
        OPRID : Integer;
        DULFG : Integer;
        STATS : Integer; 
        RJNOT : String(100);
        DRFTT : String(100) ;
    }

}