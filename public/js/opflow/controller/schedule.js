/**
 * /schedule.html page.
 */
define(['jquery', 'opflow/model/schedule', 'handlebars', 'text!opflow/view/schedule/app-content-header.html'], function($, schedule, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        APIcall(2);
        //PopulateDataTable();
        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(teminitplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
    };

   

        function PopulateDataTableTest(data, index) {
            //debugger;
            var tempData = data;
            var dataSet = [
                
               { 
                BundleID:1,
               CardDescription:null,
               CardID:1,
               CaseID:0,
               EstDelayMinutes:null,
               FlowDescription:null,
               FlowID:6,
               FlowStepDescription:null,
               LocationID:1,
               PatientID:6,
               ProcedureDescription:"AORTO-BIFEM",
               ProcedureID:1,
               ProviderID:1,
               RoomDescription:"HAV1",
               RoomID:1,
               ScheduleDate:"2018-01-19T00:00:00",
               ScheduleTime:"12:30:10.9170000",
               SpecialtyID:1,
               SurgeonFirstName:null,
               SurgeonLastName:null,
               SurgeryID:6,
               SurgeryStatus:"A",
               UserID:1,
               UserRoleID:1
               }
               
            ];
 
           var vTable =  $('#datatable1').DataTable;
            if (vTable =="undefined")
            {
                //DisplayMessage(' Could not access datatable [$("#datatable1").DataTable]') 
                return;
                
            }
            $('#datatable1').DataTable
            ( 
                {
                    data: dataSet,
                    columns: 
                    [
                        { title: "Name" },
                        { title: "Time" },
                        { title: "Room Descr" },
                        { title: "Age" },
                        { title: "Gender" },
                        { title: "PrefCard" },
                        { title: "Alerts" },
                        { title: "Arteriogram" },
                        { title: "Description" }
                    ]
                } 
            );
        }

        function PopulateDataTable(data, index) {
            switch(index) {
                case 1:
                //populate datatable1
                    break;
                case 2:
                PopulateDataTableTest(data, index);
                    //populate datatable1
                    break;
                default:
                    //populate datatable1
                    break;
            }
        }

        function APIcall(index){
            debugger;
            var vParams;
            var url = '';
            var urlAPI;
            switch(index) {
                case 1:
                    url = 'to be defined';
                    //DisplayMessage('calling API to populate datatable #1')
                    break;
                case 2:
                    urlAPI = '/api/Surgery/cases';
                    vParams = {userId:1, providerId:1, locationId:1, scheduleDate: '1/27/2018', roomId: null };
                    vParams.userId = 1;
                    vParams.providerId = 1;
                    vParams.locationId = 1;
                    vParams.scheduleDate = '1/19/2018';
                    vParams.roomId = null;
                    url = '/api/Surgery/cases?userId=1&providerId=1&locationId=1&scheduleDate=01%2F27%2F2018&roomId=null';
                   // DisplayMessage('calling API to populate datatable #2' + '\n' + url)
                    break;
                default:
                    urlAPI = '/api/Surgery/cases';
                    vParams = {userId:1, providerId:1, locationId:1, scheduleDate: '1/27/2018', roomId: null };
                    vParams.userId = 1;
                    vParams.providerId = 1;
                    vParams.locationId = 1;
                    vParams.scheduleDate = '1/27/2018';
                    vParams.roomId = null;
                    url = urlFred;
                    /*'/api/Surgery/cases?userId=1&providerId=1&locationId=1&scheduleDate=01%2F27%2F2018&roomId=null';*/
            }


            $.ajax
            ({
                url : 'https://opflowservice.azurewebsites.net' + urlAPI,
                type : 'GET',
                dataType : 'json',
                data : vParams,
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success : function(data) {
                    debugger;
                    PopulateDataTable(data, index);
                },
                error: function (xhr, ajaxOptions, thrownError) {
                    debugger;
                    var errMsg = '';
                    var textReponse = JSON.parse(xhr.responseText);
                    var textReponseText = textReponse.Message;
                    errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
                    //DisplayMessage(errMsg);
               
                }
            });
        }
     
 

    // Initialize the page.
    init();

    // Public API
    return {};
});