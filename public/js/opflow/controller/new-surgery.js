/**
 * /new-surgery.html page.
 */
define(['jquery', 'opflow/model/new-surgery', 'handlebars', 'text!opflow/view/new-surgery/app-content-header.html'], function($, cards, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        //Disable surgeonName until Speciality has been chosen
        var specialtyId = 0;
        $('#surgeonName').attr('disabled', 'disabled');
        $('#Bundle').attr('disabled', 'disabled');  
        APIcall(1);



        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);

        //Enable surgeonName once Speciality has loaded and call the API
        $('#Specialty').change(function() {
            //alert($('#Specialty').val());
            $('#surgeonName').removeAttr('disabled');
            $('#Bundle').removeAttr('disabled');
            APIcall(2);
            APIcall(3);
        });
    };

    function APIcall(index){
        //debugger;
        var url = '';
        switch(index) {
            case 1:
                url = '/api/Specialty?providerId=1&locationId=1';
                break;
            case 2:
                url = '/api/Surgeon?specialtyId=1&providerId=1&locationId=1';
                break;
            case 3:
                url = '/api/Bundle?specialtyId=2&providerId=1&locationId=1';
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
                PopulateDropDown(data, index);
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

    function PopulateDropDown(data, index) {
        switch(index) {
            case 1:
                $.each(data, function (i, item) {
                    $('#Specialty').append($('<option>', { 
                        value: item.SpecialtyID,
                        text : item.SpecialtyDescription 
                    }));
                });
                break;
            case 2:
                $('#surgeonName').empty();
                $.each(data, function (i, item) {
                    $('#surgeonName').append($('<option>', { 
                        value: item.FirstName,
                        text : item.FirstName
                    }));
                });
                break;
            case 3:
                $('#Bundle').empty();
                $.each(data, function (i, item) {
                    $('#Bundle').append($('<option>', { 
                        value: item.BundleID,
                        text : item.BundleDescription
                    }));
                });
                break;
             default:
                 break;
        }
    }

    // Initialize the page.
    init();

    // Public API
    return {};
});