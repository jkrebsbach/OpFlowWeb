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
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
    };

   

        function PopulateDataTableTest() {
            //debugger;
            var dataSet = [
                [ "Tiger Nixon", "02/06/2018", "Room Descript", "55", "M", "1", "1", "Arthegorizm", "Expanded Description" ],
                [ "Tiger Nixon", "02/06/2018", "Room Descript", "55", "M", "1", "1", "Arthegorizm", "Expanded Description" ]
            ];
 
           var vTable =  $('#datatable1').DataTable;
            if (vTable =="undefined")
            {
                //DisplayMessage(' Could not access datatable [$("#datatable1").DataTable]') 
                break;
                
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
                    //populate datatable1
                    break;
                default:
                    //populate datatable1
                    break;
            }
        }

        function APIcall(index){
            //debugger;
            var url = '';
            switch(index) {
                case 1:
                    url = 'to be defined';
                    //DisplayMessage('calling API to populate datatable #1')
                    break;
                case 2:
                    url = '/api/Surgery/cases?userId=1&providerId=1&locationId=1&scheduleDate=01%2F27%2F2018&roomId=null';
                   // DisplayMessage('calling API to populate datatable #2' + '\n' + url)
                    break;
                default:
                    url = '/api/Surgery/cases?userId=1&providerId=1&locationId=1&scheduleDate=01%2F27%2F2018&roomId=null';
            }


            $.ajax
            ({
                url : 'https://opflowservice.azurewebsites.net' + url,
                type : 'GET',
                dataType : 'json',
                headers: {
                    "Authorization": "Bearer " + localStorage.access_token
                },
                success : function(data) {
                    PopulateDataTable(data, index);
                },
                error: function (xhr, ajaxOptions, thrownError) {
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