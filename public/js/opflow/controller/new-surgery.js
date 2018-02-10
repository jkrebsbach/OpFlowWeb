/**
 * /new-surgery.html page.
 */
define(['jquery', 'opflow/model/new-surgery', 'handlebars', 'text!opflow/view/new-surgery/app-content-header.html'], function($, cards, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {
        //these are stored values for REX
        var providerId = 1;
        var locationId = 1;
        var specialtyId;
        var bundleId;
        //Disable surgeonName until Speciality has been chosen
        $('#surgeonName').attr('disabled', 'disabled');
        $('#Bundle').attr('disabled', 'disabled');

        //Disable Default Card/Flow/Room until bundle is called
        $('#defaultCard').attr('disabled', 'disabled');
        $('#defaultFlow').attr('disabled', 'disabled');
        $('#defaultRoom').attr('disabled', 'disabled');

        //Load list of specialtys on initialization
        initAPIcall(providerId, locationId);

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);

        //Enable surgeonName once Speciality has loaded and call the API
        $('#Specialty').change(function() {

            //Enable DropDowns
            $('#surgeonName').removeAttr('disabled');
            $('#Bundle').removeAttr('disabled');
            
            specialtyId = $('#Specialty').val();
            APIcall('loadBundle', specialtyId, providerId, locationId);
            APIcall('loadSurgeon', specialtyId, providerId, locationId);

        });

        //Enable surgeonName once Speciality has loaded and call the API
        $('#Bundle').change(function() {

            //Enable Default Card/Flow/Room
            $('#defaultCard').removeAttr('disabled');
            $('#defaultFlow').removeAttr('disabled');
            $('#defaultRoom').removeAttr('disabled');
            
            bundleId = $('#Bundle').val();
            CardFlowRoomAPIcall(bundleId);
            
        });
    };

    function initAPIcall(providerId, locationId){
        var url = `/api/Specialty?providerId=${providerId}&locationId=${locationId}`;
    
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                PopulateSpecialtyDropDown(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }


    function CardFlowRoomAPIcall(bundleId){
        //COME BACK TO THIS
        var url = `/api/card/bundledefault?bundleId=${bundleId}`;
    
        $.ajax
        ({
            url : 'https://opflowservice.azurewebsites.net' + url,
            type : 'GET',
            dataType : 'json',
            headers: {
                "Authorization": "Bearer " + localStorage.access_token
            },
            success : function(data) {
                console.log(data);
                //PopulateDefaultCardFlowRoom(data);
            },
            error: function (xhr, ajaxOptions, thrownError) {
                var errMsg = '';
                var textReponse = JSON.parse(xhr.responseText);
                var textReponseText = textReponse.Message;
                errMsg = xhr.status + ' ' + textReponseText + ' ' + thrownError + ' ' + ajaxOptions;
           
            }
        });
    }

    function APIcall(option, specialtyId, providerId, locationId){
        //debugger;
        var url = '';
        switch(option) {
            case 'loadBundle':
                url = `/api/Bundle?specialtyId=${specialtyId}&providerId=${providerId}&locationId=${locationId}`;
                break;
            case 'loadSurgeon':
                url = `/api/Surgeon?specialtyId=${specialtyId}&providerId=${providerId}&locationId=${locationId}`;
                break;
            default:
                url = '';
                console.log("An error has occured");
                break;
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
                PopulateOtherDropDowns(data,option);
               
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

    function PopulateSpecialtyDropDown(data) {
        $.each(data, function (i, item) {
            $('#Specialty').append($('<option>', { 
                value: item.SpecialtyID,
                text : item.SpecialtyDescription 
            }));
        });
    }

    function PopulateOtherDropDowns(data, option) {
        switch(option) {
            case 'loadSurgeon':
                $('#surgeonName').empty();
                $.each(data, function (i, item) {
                    $('#surgeonName').append($('<option>', { 
                        value: item.FirstName,
                        text : item.FirstName
                    }));
                });
                break;
            case 'loadBundle':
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