# OpFlow Web Front End Documentation

## Directory Structure

* /
** /master => _Contains uncompiled source files for the project_
** */public => _Document root_*
*** /app => _Sample pages from the Angle bootstrap theme_
*** /server => _Sample json files that can be used until the API is connected._
*** /vendor => _Third party libraries_
** /resources => _Developer team resources and documentation for the project_

## API Authentication Example

```javascript
export class AuthService {

  constructor(private http: Http) {}

  login(credentials) {
    //const body = JSON.stringify({
       // grant_type: 'password',
      //  username: 'info@opflowtech.com',
     //   password: 'OpFlow1!'
    //});
    const body = "grant_type=password&username=info@opflowtech.com&password=OpFlow1!";

    //const headers = new HttpHeaders({
    //    'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8'
    //  });
    let headers = new Headers({'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8'});
    let options = new RequestOptions({ headers: headers });

    this.http.post('https://opflowservice.azurewebsites.net/Token', body,  options)
      .map(res => res.json())
      .subscribe(
        // We're assuming the response will be an object
        // with the JWT on an id_token key
        data => {
          console.log('hello world');
          console.log(JSON.stringify(data));
          localStorage.setItem('accessToken', data.access_token);
        },

        error => console.log(error)
      );
  }

    loggedIn() {
        return tokenNotExpired();
    }
}

.headers.add("authentication": "Bearer " + data.access_token);
```

## Angle Theme
https://wrapbootstrap.com/theme/angle-bootstrap-admin-template-WB04HF123

## Icon Set
material.io/icons

## Staging Site
https://opflowweb.azurewebsites.net/
Just push to master and the code will be automatically deployed.

## Swagger API Documentation
http://opflowservice.azurewebsites.net/swagger/ui/index

## Business Documentation
https://drive.google.com/drive/folders/0B4VSvt24sY-nUVRBT2ZVc3kybkE
