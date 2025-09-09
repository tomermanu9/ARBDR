namespace RSMViews;
using { RSM.T AS T } from './schema';

context CdsView {
    
    // @cds.persistence.exists
    define view ![JSADetailsView] as select from T.JSADT {
        key JSAID as ![JSAID],
        IDATE as ![Date],
        TPACT as ![TopActivityTitle],
        JSANM as ![SubTitle],
        LOCAT as ![Location],
        RKREG as ![RiskRegister],
        JSANO as ![UniqueSystemGenerateNumber],
        STATS as ![Status]
    }
}
