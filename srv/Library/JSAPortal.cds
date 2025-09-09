using RSM as RSM from '../../db/schema';

using { RSMViews.CdsView as CdsView } from '../../db/CdsView';


service JSAPortal {

    

    entity JSADetailsView as select from  CdsView.JSADetailsView;

    //new table entity view 
    entity JSADetails as select from RSM.T.JSADT;





    // Post Services

    // JSA details
    action crjsarkw3vvuapn6(D4OXYPALUYAIDNSO:String) returns String; //Post

    //JSA Approved
    action md48xgjtdgzzrwrx(D4OXYPALUYAIDNSO:String) returns String; //Post

    //JSA Rejected
    action ern5ontjj8fre32c(D4OXYPALUYAIDNSO:String) returns String; //Post

    //JSA Reviewed
    action pg9m3wjqpnstoaf7(D4OXYPALUYAIDNSO:String) returns String; //Post

    //JSA Send Back
    action a8011jhx7exl07ax(D4OXYPALUYAIDNSO:String) returns String; //Post

}